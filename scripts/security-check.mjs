import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { execSync } from 'node:child_process';

const ROOT = process.cwd();
const SCAN_DIRS = ['src', 'scripts'];
const EXTRA_FILES = ['index.html'];
const ALLOWED_EXTS = new Set(['.ts', '.tsx', '.js', '.mjs', '.css', '.html']);

/**
 * Static OWASP & Secret Hygiene Rules for Frontend Codebases
 */
const RULES = [
  {
    id: 'OWASP-XSS-01',
    name: 'Avoid dangerouslySetInnerHTML',
    pattern: /dangerouslySetInnerHTML/,
  },
  {
    id: 'OWASP-XSS-02',
    name: 'Avoid dynamic code execution (eval / new Function)',
    pattern: /\beval\s*\(|new\s+Function\s*\(/,
  },
  {
    id: 'OWASP-XSS-03',
    name: 'Avoid raw DOM HTML sinks (innerHTML / outerHTML / document.write)',
    pattern: /\.(innerHTML|outerHTML)\s*=|document\.write\s*\(/,
  },
  {
    id: 'OWASP-SEC-01',
    name: 'Avoid hardcoded secrets / private tokens',
    pattern:
      /(?:api_key|apikey|secret_key|private_key|auth_token|password)\s*[:=]\s*['"][A-Za-z0-9_\-]{12,}['"]/i,
  },
  {
    id: 'OWASP-TRANS-01',
    name: 'Avoid insecure non-localhost http:// URLs',
    pattern: /http:\/\/(?!localhost|127\.0\.0\.1|www\.w3\.org)/i,
  },
];

function collectFiles(dir) {
  const results = [];
  let entries;
  try {
    entries = readdirSync(dir);
  } catch {
    return results;
  }

  for (const entry of entries) {
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      results.push(...collectFiles(full));
    } else if (ALLOWED_EXTS.has(extname(entry))) {
      results.push(full);
    }
  }
  return results;
}

const files = [
  ...SCAN_DIRS.flatMap((d) => collectFiles(join(ROOT, d))),
  ...EXTRA_FILES.map((f) => join(ROOT, f)),
];

const findings = [];

for (const file of files) {
  // Skip self-scan of regex definitions inside this scanner
  if (file.endsWith('security-check.mjs')) continue;

  const content = readFileSync(file, 'utf8');
  const lines = content.split(/\r?\n/);

  lines.forEach((line, idx) => {
    for (const rule of RULES) {
      if (rule.pattern.test(line)) {
        findings.push({
          file: file.replace(`${ROOT}\\`, '').replace(`${ROOT}/`, ''),
          line: idx + 1,
          rule: rule.id,
          message: rule.name,
        });
      }
    }

    // Check target="_blank" links enforce rel="noopener noreferrer"
    if (/target\s*=\s*["']_blank["']/.test(line) && !/noopener/.test(line)) {
      findings.push({
        file: file.replace(`${ROOT}\\`, '').replace(`${ROOT}/`, ''),
        line: idx + 1,
        rule: 'OWASP-TAB-01',
        message: 'External _blank links must include rel="noopener noreferrer"',
      });
    }
  });
}

// Check index.html referrer policy hygiene
const indexHtml = readFileSync(join(ROOT, 'index.html'), 'utf8');
if (!/name="referrer"/i.test(indexHtml)) {
  findings.push({
    file: 'index.html',
    line: 1,
    rule: 'OWASP-HDR-01',
    message: 'Missing <meta name="referrer" content="strict-origin-when-cross-origin" />',
  });
}

if (findings.length > 0) {
  console.error('Security scan failed with findings:');
  for (const f of findings) {
    console.error(`  [${f.rule}] ${f.file}:${f.line} — ${f.message}`);
  }
  process.exit(1);
}

console.log(`Static OWASP check passed across ${files.length} files.`);

// Dependency audit (high/critical vulnerabilities block release)
try {
  execSync('npm audit --audit-level=high', { stdio: 'inherit' });
  console.log('Dependency vulnerability audit passed (no high/critical CVEs).');
} catch {
  console.error('npm audit reported high or critical vulnerabilities.');
  process.exit(1);
}

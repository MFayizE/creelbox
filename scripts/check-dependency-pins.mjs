#!/usr/bin/env node
// Fail if any dependency version uses a semver range (^ ~ >= > ||) instead of
// an exact pin. Protects the supply-chain posture set in bunfig.toml.
//
// Allowed: exact ("1.2.3", "1.2.3-beta.4"), registry aliases to an exact version
// ("npm:pkg@1.2.3"), workspace, file:, link:, git URLs,
// and "catalog:" when the root catalog entry it points at is itself exact.
// Disallowed: "^1.0.0", "~1.0.0", ">=1.0.0", "1.x", "*", "latest", bare majors.

import {readFileSync} from 'node:fs'

const PKG_PATHS = ['package.json', 'apps/android/package.json']
const SECTIONS = ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies']

// Anything starting with these is a non-registry spec we don't pin.
const PROTOCOL_PREFIXES = ['workspace:', 'file:', 'link:', 'portal:', 'git+', 'git:', 'github:', 'http:', 'https:']

// Exact semver: digits.digits.digits with optional -pre.N or +meta.
const EXACT_SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/

const offenders = []
const overrideMismatches = []

// "npm:@scope/name@1.2.3" — the version follows the last "@" (a scoped name
// has its own leading "@"). An alias is a registry fetch, so it pins like one.
function isExactNpmAlias(range) {
	if (!range.startsWith('npm:')) return false
	const at = range.lastIndexOf('@')
	return at > 'npm:'.length && EXACT_SEMVER.test(range.slice(at + 1))
}

function isPinned(range) {
	return PROTOCOL_PREFIXES.some(p => range.startsWith(p)) || EXACT_SEMVER.test(range) || isExactNpmAlias(range)
}

for (const pkgPath of PKG_PATHS) {
	const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'))
	const catalog = pkg.catalog ?? {}
	const overrides = pkg.overrides ?? {}

	for (const [name, range] of Object.entries(catalog)) {
		if (typeof range !== 'string' || !isPinned(range)) offenders.push({pkgPath, section: 'catalog', name, range})
	}

	for (const section of SECTIONS) {
		const deps = pkg[section]
		if (!deps) continue
		for (const [name, range] of Object.entries(deps)) {
			if (typeof range !== 'string') continue
			if (Object.hasOwn(overrides, name) && typeof overrides[name] === 'string' && overrides[name] !== range) {
				overrideMismatches.push({pkgPath, section, name, range, override: overrides[name]})
			}
			if (isPinned(range)) continue
			if (range === 'catalog:' && Object.hasOwn(catalog, name)) continue
			offenders.push({pkgPath, section, name, range})
		}
	}
}

if (offenders.length === 0 && overrideMismatches.length === 0) {
	console.log(`[check:pins] OK — all dependencies exact-pinned`)
	process.exit(0)
}

if (offenders.length > 0) {
	console.error(`[check:pins] FAIL — ${offenders.length} dependency/ies use ranges:`)
	for (const {pkgPath, section, name, range} of offenders) {
		console.error(`  ${pkgPath}\t${section}\t${name}\t${range}`)
	}
	console.error(`\nReplace with exact versions (look up resolved version in bun.lock).` + `\nSupply-chain posture requires exact pins — see bunfig.toml.`)
}
if (overrideMismatches.length > 0) {
	console.error(`[check:pins] FAIL — ${overrideMismatches.length} direct pin(s) disagree with override:`)
	for (const {pkgPath, section, name, range, override} of overrideMismatches) {
		console.error(`  ${pkgPath}\t${section}\t${name}\tpin=${range}\toverride=${override}`)
	}
}
process.exit(1)

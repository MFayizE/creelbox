import {describe, expect, it} from 'vite-plus/test'
import {compareVersions, decideChannelAction, extractHomebrewVersion, extractScoopVersion} from '../../scripts/publish-channel.js'
import {buildCycloneDxSbom, parsePackageJson} from '../../scripts/generate-sbom.js'

describe('publish-channel (M-157)', () => {
	it('compares semver versions numerically including leading v', () => {
		expect(compareVersions('1.2.10', '1.2.9')).toBe(1)
		expect(compareVersions('v1.2.3', '1.2.3')).toBe(0)
		expect(compareVersions('1.2.0', '1.3.0')).toBe(-1)
		expect(compareVersions('1.2.3-beta.1', '1.2.3')).toBe(-1)
		expect(compareVersions('1.2.3-beta.2', '1.2.3-beta.10')).toBe(-1)
	})

	it('decides publish, skip-equal, or refuse-downgrade', () => {
		expect(decideChannelAction(null, '1.0.0')).toBe('publish')
		expect(decideChannelAction('1.0.0', '1.0.1')).toBe('publish')
		expect(decideChannelAction('v1.0.1', '1.0.1')).toBe('skip-equal')
		expect(decideChannelAction('1.0.2', '1.0.1')).toBe('refuse-downgrade')
	})

	it('extracts current version from Scoop JSON and Homebrew cask', () => {
		expect(extractScoopVersion('{"version":"1.2.3"}')).toBe('1.2.3')
		expect(extractScoopVersion('{}')).toBeNull()
		expect(extractHomebrewVersion('cask "creelbox" do\n  version "1.2.3"\nend\n')).toBe('1.2.3')
		expect(extractHomebrewVersion('cask "creelbox" do\nend\n')).toBeNull()
	})
})

describe('publish-channel rejects a manifest it cannot read', () => {
	it.each(['[]', 'null', '"1.0.0"', '{"version":1}', '{"version":null}'])('throws on %s', text => {
		expect(() => extractScoopVersion(text)).toThrow(/Scoop manifest/)
	})
})

describe('generate-sbom (M-324)', () => {
	it('reads the name, version and dependencies of package.json and nothing else', () => {
		expect(parsePackageJson({name: 'creelbox', version: '1.2.3', private: true})).toEqual({name: 'creelbox', version: '1.2.3'})
		expect(parsePackageJson({name: 'creelbox', version: '1.2.3', dependencies: {zod: '3.25.0'}})).toEqual({name: 'creelbox', version: '1.2.3', dependencies: {zod: '3.25.0'}})
	})

	it.each([null, [], {}, {name: 'creelbox'}, {name: 'creelbox', version: 1}, {name: 'creelbox', version: '1.2.3', dependencies: []}, {name: 'creelbox', version: '1.2.3', dependencies: {zod: 3}}])('rejects a malformed package.json: %j', value => {
		expect(() => parsePackageJson(value)).toThrow(/package\.json/)
	})

	it('produces a valid CycloneDX 1.5 BOM with metadata and sorted components', () => {
		const bom = buildCycloneDxSbom({name: 'creelbox', version: '1.2.3', dependencies: {zod: '3.25.0', electron: '45.7.0'}})
		expect(bom.bomFormat).toBe('CycloneDX')
		expect(bom.specVersion).toBe('1.5')
		expect(bom.metadata.component).toMatchObject({name: 'creelbox', version: '1.2.3'})
		expect(bom.components.map(c => c.name)).toEqual(['electron', 'zod'])
		expect(bom.components[0].purl).toBe('pkg:npm/electron@45.7.0')
	})
})

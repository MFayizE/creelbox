// Hosts a request Creelbox makes on its own (not one the user typed) must never
// reach: the user's machine and local network.

import {BlockList, isIP} from 'node:net'

// Address ranges a fetch must never reach. BlockList also matches IPv4-mapped
// IPv6 forms (::ffff:7f00:1) against the IPv4 rules, which matters because the
// WHATWG URL parser rewrites a dotted [::ffff:127.0.0.1] literal to hex groups.
const BLOCKED_ADDRESSES = new BlockList()
for (const [network, prefix] of [
	['0.0.0.0', 8], // "this" network
	['10.0.0.0', 8], // RFC 1918
	['100.64.0.0', 10], // CGNAT shared space
	['127.0.0.0', 8], // loopback
	['169.254.0.0', 16], // link-local
	['172.16.0.0', 12], // RFC 1918
	['192.0.0.0', 24], // protocol assignments
	['192.0.2.0', 24], // documentation
	['192.168.0.0', 16], // RFC 1918
	['198.18.0.0', 15], // benchmarking
	['198.51.100.0', 24], // documentation
	['203.0.113.0', 24], // documentation
	['224.0.0.0', 4], // multicast
	['240.0.0.0', 4] // reserved, broadcast
] as const) {
	BLOCKED_ADDRESSES.addSubnet(network, prefix, 'ipv4')
	// How an IPv6-only network writes the same address (NAT64, RFC 6052).
	BLOCKED_ADDRESSES.addSubnet(`64:ff9b::${network}`, 96 + prefix, 'ipv6')
}
for (const [network, prefix] of [
	['::', 96], // unspecified, loopback, IPv4-compatible
	['64:ff9b:1::', 48], // local NAT64
	['100::', 64], // discard
	['2001::', 23], // protocol assignments, Teredo
	['2001:db8::', 32], // documentation
	['2002::', 16], // 6to4, which can wrap any IPv4 address
	['3fff::', 20], // documentation
	['fc00::', 7], // unique-local
	['fe80::', 10], // link-local
	['fec0::', 10], // site-local
	['ff00::', 8] // multicast
] as const)
	BLOCKED_ADDRESSES.addSubnet(network, prefix, 'ipv6')

/** True for an IP address on the internet; false for any other text. */
export function isPublicAddress(address: string): boolean {
	return isIP(address) !== 0 && !isPrivateHostname(address)
}

/** True when the host must not be fetched: loopback, private, or otherwise not on the internet (name-level check only, terminal-dot aliases canonicalized). */
export function isPrivateHostname(hostname: string): boolean {
	const host = hostname
		.toLowerCase()
		.replace(/^\[|\]$/g, '')
		.replace(/\.+$/, '')
	if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.internal')) return true
	const family = isIP(host)
	if (family === 4) return BLOCKED_ADDRESSES.check(host, 'ipv4')
	if (family === 6) return BLOCKED_ADDRESSES.check(host, 'ipv6')
	return false
}

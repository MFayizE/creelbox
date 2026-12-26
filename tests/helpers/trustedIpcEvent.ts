import {setTrustedIpcSender} from '@main/ipc/utils.js'

export interface FakeIpcSender {
	webContents: Electron.WebContents
	mainFrame: {url: string}
	event: Electron.IpcMainInvokeEvent
}

export function createFakeIpcSender(url = 'file:///app/index.html'): FakeIpcSender {
	const mainFrame = {url}
	const webContents = {mainFrame} as unknown as Electron.WebContents
	const event = {sender: webContents, senderFrame: mainFrame} as unknown as Electron.IpcMainInvokeEvent
	return {webContents, mainFrame, event}
}

export function createForeignIpcEvent(url = 'file:///app/index.html'): Electron.IpcMainInvokeEvent {
	return createFakeIpcSender(url).event
}

export function registerTrustedTestSender(url = 'file:///app/index.html'): FakeIpcSender & {cleanup: () => void} {
	const sender = createFakeIpcSender(url)
	setTrustedIpcSender(sender.webContents)
	return {...sender, cleanup: () => setTrustedIpcSender(null)}
}

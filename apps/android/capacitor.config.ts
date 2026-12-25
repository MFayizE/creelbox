import type {CapacitorConfig} from '@capacitor/cli'
import {KeyboardResize, KeyboardStyle} from '@capacitor/keyboard'

const config: CapacitorConfig = {
	appId: 'com.creelbox.app',
	appName: 'Creelbox',
	webDir: 'dist',
	backgroundColor: '#071b18',
	android: {backgroundColor: '#071b18', allowMixedContent: false},
	plugins: {CapacitorHttp: {enabled: false}, CapacitorCookies: {enabled: false}, SystemBars: {insetsHandling: 'disable'}, StatusBar: {overlaysWebView: true, style: 'DARK', backgroundColor: '#071b18'}, Keyboard: {resize: KeyboardResize.Native, style: KeyboardStyle.Dark, resizeOnFullScreen: true}}
}

export default config

import './compat.js'
import {joinRoom,getRelaySockets,defaultRelayUrls} from 'trystero'
import qrcode from 'qrcode-generator'
window.ISLE_NET={joinRoom,getRelaySockets,defaultRelayUrls,qrcode}

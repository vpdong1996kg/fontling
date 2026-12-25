// Squeezes a finished font into WOFF2 without freezing the page. woff2-encoder 2.0.0 (MIT), built on Google's woff2.
import {compress} from './woff2-encoder.js';
onmessage=async e=>{try{postMessage({d:(await compress(e.data)).slice()})}catch(x){postMessage({error:String(x?.message||x)})}};

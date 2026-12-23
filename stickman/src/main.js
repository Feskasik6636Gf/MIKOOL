import {init} from './film.js';init().then(()=>window.DONE=1).catch(e=>{console.log('ERR',e.stack);window.DONE=1;});

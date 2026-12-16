import{r as Be,b as Uc,u as Nc,j as ce,L as Fc}from"./index-D9LIIZ8G.js";import{a as Oc,l as or,f as Ao,F as wo,c as Ro}from"./foldMap-DnGWWTgv.js";const Co={FR:{pageTitle:"Générique · Archipel d’Hochelaga",backToMap:"← Retour à la carte",pause:"Arrêter l’eau",resume:"Relancer l’eau",reduced:"Mouvement réduit",km:"km parcourus",scroll:"Faire défiler pour suivre le bateau",swipe:"Glisser dans le sens du bateau",noWebgl:"Ce navigateur ne peut pas afficher la rue en papier (WebGL).",gull:"Steven Gull, à bord",turtles:"Les tortues, sur leur bûche",turtleLines:["Bien des peuples autochtones appellent cette terre l’île de la Tortue.","Nous, les tortues géographiques, vivons dans ces rivières depuis très longtemps.","Doucement, s’il vous plaît. On prend le soleil."],sound:"Son",soundOn:"Activer le son",soundOff:"Couper le son",play:"Lancer le voyage",pause:"Arrêter le bateau",orScroll:"ou faire défiler à votre rythme",orSwipe:"ou glisser à votre rythme",failTitle:"Le générique ne peut pas être chargé pour le moment.",failBody:"Le serveur ne répond pas. Réessayez dans quelques minutes.",retry:"Réessayer",listTitle:"Générique complet",inset:"Le trajet réel du bateau, du lac Saint-Louis jusqu’après Repentigny."},EN:{pageTitle:"Credits · Hochelaga Archipelago",backToMap:"← Back to map",pause:"Pause water",resume:"Resume water",reduced:"Reduced motion",km:"km travelled",scroll:"Scroll to follow the boat",swipe:"Swipe along with the boat",noWebgl:"This browser cannot show the paper street (WebGL).",gull:"Steven Gull, aboard",turtles:"The turtles, on their log",turtleLines:["Many Indigenous peoples call this land Turtle Island.","We map turtles have lived in these rivers for a very long time.","Slowly, please. We’re sunning."],sound:"Sound",soundOn:"Turn sound on",soundOff:"Turn sound off",play:"Start the voyage",pause:"Stop the boat",orScroll:"or scroll at your own pace",orSwipe:"or swipe at your own pace",failTitle:"The credits cannot be loaded right now.",failBody:"The server is not answering. Please try again in a few minutes.",retry:"Try again",listTitle:"Full credits",inset:"The boat’s real course, from Lac Saint-Louis to past Repentigny."}};function Bc(){try{return window.localStorage.getItem("atlas-lang")==="EN"?"EN":"FR"}catch{return"FR"}}async function kc(){const n=await fetch("/api/credits",{cache:"no-store"});if(!n.ok)throw new Error(`The server answered ${n.status}.`);const e=await n.json();if(!e||!e.page||!Array.isArray(e.sections))throw new Error("The server sent no credits.");return e}const zc=[["M",1e3],["CM",900],["D",500],["CD",400],["C",100],["XC",90],["L",50],["XL",40],["X",10],["IX",9],["V",5],["IV",4],["I",1]];function Vc(n){let e="";for(const[t,i]of zc)for(;n>=i;)e+=t,n-=i;return e}function Gc(n,e){const t=e==="EN"?"en":"fr",i=t==="fr"?"en":"fr",r=a=>a&&(a[t]||a[i])||"",s=Object.fromEntries(Object.entries(n.page).map(([a,o])=>[a,r(o)]));return{lang:e,page:s,gullLines:(n.gullLines||[]).map(r).filter(Boolean),sections:n.sections.map((a,o)=>({number:Vc(o+1),label:r(a.label),title:r(a.title),note:r(a.note),people:(a.people||[]).filter(c=>c.name).map(c=>({role:r(c.role),name:c.name}))}))}}/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const oo="181",Hc=0,Po=1,Wc=2,Yl=1,jl=2,kn=3,hi=0,en=1,xn=2,Wn=0,qi=1,xr=2,Lo=3,Do=4,$l=5,Ei=100,Xc=101,qc=102,Yc=103,jc=104,$c=200,da=201,Kc=202,Jc=203,pa=204,yr=205,Zc=206,Qc=207,eh=208,th=209,nh=210,ih=211,rh=212,sh=213,ah=214,ma=0,ga=1,_a=2,ji=3,va=4,xa=5,ba=6,Ma=7,lo=0,oh=1,lh=2,li=0,ch=1,hh=2,fh=3,uh=4,dh=5,ph=6,mh=7,Kl=300,$i=301,Ki=302,Sa=303,ya=304,xs=306,Tr=1e3,Gn=1001,Ta=1002,ln=1003,gh=1004,Lr=1005,mn=1006,ws=1007,wi=1008,Rn=1009,Jl=1010,Zl=1011,Er=1012,co=1013,Ri=1014,Hn=1015,er=1016,ho=1017,fo=1018,Ar=1020,Ql=35902,ec=35899,tc=1021,nc=1022,Mn=1023,wr=1026,Rr=1027,ic=1028,uo=1029,po=1030,mo=1031,go=1033,os=33776,ls=33777,cs=33778,hs=33779,Ea=35840,Aa=35841,wa=35842,Ra=35843,Ca=36196,Pa=37492,La=37496,Da=37808,Ia=37809,Ua=37810,Na=37811,Fa=37812,Oa=37813,Ba=37814,ka=37815,za=37816,Va=37817,Ga=37818,Ha=37819,Wa=37820,Xa=37821,qa=36492,Ya=36494,ja=36495,$a=36283,Ka=36284,Ja=36285,Za=36286,_h=3200,rc=3201,sc=0,vh=1,si="",Dt="srgb",Ji="srgb-linear",ms="linear",gt="srgb",Di=7680,Io=519,xh=512,bh=513,Mh=514,ac=515,Sh=516,yh=517,Th=518,Eh=519,Uo=35044,No="300 es",An=2e3,gs=2001;function oc(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function _s(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function Ah(){const n=_s("canvas");return n.style.display="block",n}const Fo={};function Oo(...n){const e="THREE."+n.shift();console.log(e,...n)}function qe(...n){const e="THREE."+n.shift();console.warn(e,...n)}function wt(...n){const e="THREE."+n.shift();console.error(e,...n)}function Cr(...n){const e=n.join(" ");e in Fo||(Fo[e]=!0,qe(...n))}function wh(n,e,t){return new Promise(function(i,r){function s(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:r();break;case n.TIMEOUT_EXPIRED:setTimeout(s,t);break;default:i()}}setTimeout(s,t)})}class tr{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){const i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){const i=this._listeners;if(i===void 0)return;const r=i[e];if(r!==void 0){const s=r.indexOf(t);s!==-1&&r.splice(s,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const i=t[e.type];if(i!==void 0){e.target=this;const r=i.slice(0);for(let s=0,a=r.length;s<a;s++)r[s].call(this,e);e.target=null}}}const kt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Rs=Math.PI/180,Qa=180/Math.PI;function Pr(){const n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(kt[n&255]+kt[n>>8&255]+kt[n>>16&255]+kt[n>>24&255]+"-"+kt[e&255]+kt[e>>8&255]+"-"+kt[e>>16&15|64]+kt[e>>24&255]+"-"+kt[t&63|128]+kt[t>>8&255]+"-"+kt[t>>16&255]+kt[t>>24&255]+kt[i&255]+kt[i>>8&255]+kt[i>>16&255]+kt[i>>24&255]).toLowerCase()}function Ze(n,e,t){return Math.max(e,Math.min(t,n))}function Rh(n,e){return(n%e+e)%e}function Cs(n,e,t){return(1-t)*n+t*e}function lr(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function Zt(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}class Ne{constructor(e=0,t=0){Ne.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,i=this.y,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6],this.y=r[1]*t+r[4]*i+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Ze(this.x,e.x,t.x),this.y=Ze(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Ze(this.x,e,t),this.y=Ze(this.y,e,t),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Ze(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const i=this.dot(e)/t;return Math.acos(Ze(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const i=Math.cos(t),r=Math.sin(t),s=this.x-e.x,a=this.y-e.y;return this.x=s*i-a*r+e.x,this.y=s*r+a*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class nr{constructor(e=0,t=0,i=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=r}static slerpFlat(e,t,i,r,s,a,o){let c=i[r+0],l=i[r+1],h=i[r+2],f=i[r+3],m=s[a+0],d=s[a+1],_=s[a+2],M=s[a+3];if(o<=0){e[t+0]=c,e[t+1]=l,e[t+2]=h,e[t+3]=f;return}if(o>=1){e[t+0]=m,e[t+1]=d,e[t+2]=_,e[t+3]=M;return}if(f!==M||c!==m||l!==d||h!==_){let u=c*m+l*d+h*_+f*M;u<0&&(m=-m,d=-d,_=-_,M=-M,u=-u);let p=1-o;if(u<.9995){const R=Math.acos(u),T=Math.sin(R);p=Math.sin(p*R)/T,o=Math.sin(o*R)/T,c=c*p+m*o,l=l*p+d*o,h=h*p+_*o,f=f*p+M*o}else{c=c*p+m*o,l=l*p+d*o,h=h*p+_*o,f=f*p+M*o;const R=1/Math.sqrt(c*c+l*l+h*h+f*f);c*=R,l*=R,h*=R,f*=R}}e[t]=c,e[t+1]=l,e[t+2]=h,e[t+3]=f}static multiplyQuaternionsFlat(e,t,i,r,s,a){const o=i[r],c=i[r+1],l=i[r+2],h=i[r+3],f=s[a],m=s[a+1],d=s[a+2],_=s[a+3];return e[t]=o*_+h*f+c*d-l*m,e[t+1]=c*_+h*m+l*f-o*d,e[t+2]=l*_+h*d+o*m-c*f,e[t+3]=h*_-o*f-c*m-l*d,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,r){return this._x=e,this._y=t,this._z=i,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const i=e._x,r=e._y,s=e._z,a=e._order,o=Math.cos,c=Math.sin,l=o(i/2),h=o(r/2),f=o(s/2),m=c(i/2),d=c(r/2),_=c(s/2);switch(a){case"XYZ":this._x=m*h*f+l*d*_,this._y=l*d*f-m*h*_,this._z=l*h*_+m*d*f,this._w=l*h*f-m*d*_;break;case"YXZ":this._x=m*h*f+l*d*_,this._y=l*d*f-m*h*_,this._z=l*h*_-m*d*f,this._w=l*h*f+m*d*_;break;case"ZXY":this._x=m*h*f-l*d*_,this._y=l*d*f+m*h*_,this._z=l*h*_+m*d*f,this._w=l*h*f-m*d*_;break;case"ZYX":this._x=m*h*f-l*d*_,this._y=l*d*f+m*h*_,this._z=l*h*_-m*d*f,this._w=l*h*f+m*d*_;break;case"YZX":this._x=m*h*f+l*d*_,this._y=l*d*f+m*h*_,this._z=l*h*_-m*d*f,this._w=l*h*f-m*d*_;break;case"XZY":this._x=m*h*f-l*d*_,this._y=l*d*f-m*h*_,this._z=l*h*_+m*d*f,this._w=l*h*f+m*d*_;break;default:qe("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const i=t/2,r=Math.sin(i);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,i=t[0],r=t[4],s=t[8],a=t[1],o=t[5],c=t[9],l=t[2],h=t[6],f=t[10],m=i+o+f;if(m>0){const d=.5/Math.sqrt(m+1);this._w=.25/d,this._x=(h-c)*d,this._y=(s-l)*d,this._z=(a-r)*d}else if(i>o&&i>f){const d=2*Math.sqrt(1+i-o-f);this._w=(h-c)/d,this._x=.25*d,this._y=(r+a)/d,this._z=(s+l)/d}else if(o>f){const d=2*Math.sqrt(1+o-i-f);this._w=(s-l)/d,this._x=(r+a)/d,this._y=.25*d,this._z=(c+h)/d}else{const d=2*Math.sqrt(1+f-i-o);this._w=(a-r)/d,this._x=(s+l)/d,this._y=(c+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Ze(this.dot(e),-1,1)))}rotateTowards(e,t){const i=this.angleTo(e);if(i===0)return this;const r=Math.min(1,t/i);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const i=e._x,r=e._y,s=e._z,a=e._w,o=t._x,c=t._y,l=t._z,h=t._w;return this._x=i*h+a*o+r*l-s*c,this._y=r*h+a*c+s*o-i*l,this._z=s*h+a*l+i*c-r*o,this._w=a*h-i*o-r*c-s*l,this._onChangeCallback(),this}slerp(e,t){if(t<=0)return this;if(t>=1)return this.copy(e);let i=e._x,r=e._y,s=e._z,a=e._w,o=this.dot(e);o<0&&(i=-i,r=-r,s=-s,a=-a,o=-o);let c=1-t;if(o<.9995){const l=Math.acos(o),h=Math.sin(l);c=Math.sin(c*l)/h,t=Math.sin(t*l)/h,this._x=this._x*c+i*t,this._y=this._y*c+r*t,this._z=this._z*c+s*t,this._w=this._w*c+a*t,this._onChangeCallback()}else this._x=this._x*c+i*t,this._y=this._y*c+r*t,this._z=this._z*c+s*t,this._w=this._w*c+a*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),r=Math.sqrt(1-i),s=Math.sqrt(i);return this.set(r*Math.sin(e),r*Math.cos(e),s*Math.sin(t),s*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class B{constructor(e=0,t=0,i=0){B.prototype.isVector3=!0,this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Bo.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Bo.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,i=this.y,r=this.z,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6]*r,this.y=s[1]*t+s[4]*i+s[7]*r,this.z=s[2]*t+s[5]*i+s[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,i=this.y,r=this.z,s=e.elements,a=1/(s[3]*t+s[7]*i+s[11]*r+s[15]);return this.x=(s[0]*t+s[4]*i+s[8]*r+s[12])*a,this.y=(s[1]*t+s[5]*i+s[9]*r+s[13])*a,this.z=(s[2]*t+s[6]*i+s[10]*r+s[14])*a,this}applyQuaternion(e){const t=this.x,i=this.y,r=this.z,s=e.x,a=e.y,o=e.z,c=e.w,l=2*(a*r-o*i),h=2*(o*t-s*r),f=2*(s*i-a*t);return this.x=t+c*l+a*f-o*h,this.y=i+c*h+o*l-s*f,this.z=r+c*f+s*h-a*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,i=this.y,r=this.z,s=e.elements;return this.x=s[0]*t+s[4]*i+s[8]*r,this.y=s[1]*t+s[5]*i+s[9]*r,this.z=s[2]*t+s[6]*i+s[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Ze(this.x,e.x,t.x),this.y=Ze(this.y,e.y,t.y),this.z=Ze(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Ze(this.x,e,t),this.y=Ze(this.y,e,t),this.z=Ze(this.z,e,t),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Ze(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const i=e.x,r=e.y,s=e.z,a=t.x,o=t.y,c=t.z;return this.x=r*c-s*o,this.y=s*a-i*c,this.z=i*o-r*a,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return Ps.copy(this).projectOnVector(e),this.sub(Ps)}reflect(e){return this.sub(Ps.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const i=this.dot(e)/t;return Math.acos(Ze(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,i=this.y-e.y,r=this.z-e.z;return t*t+i*i+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){const r=Math.sin(t)*e;return this.x=r*Math.sin(i),this.y=Math.cos(t)*e,this.z=r*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Ps=new B,Bo=new nr;class $e{constructor(e,t,i,r,s,a,o,c,l){$e.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,r,s,a,o,c,l)}set(e,t,i,r,s,a,o,c,l){const h=this.elements;return h[0]=e,h[1]=r,h[2]=o,h[3]=t,h[4]=s,h[5]=c,h[6]=i,h[7]=a,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const i=e.elements,r=t.elements,s=this.elements,a=i[0],o=i[3],c=i[6],l=i[1],h=i[4],f=i[7],m=i[2],d=i[5],_=i[8],M=r[0],u=r[3],p=r[6],R=r[1],T=r[4],y=r[7],S=r[2],v=r[5],A=r[8];return s[0]=a*M+o*R+c*S,s[3]=a*u+o*T+c*v,s[6]=a*p+o*y+c*A,s[1]=l*M+h*R+f*S,s[4]=l*u+h*T+f*v,s[7]=l*p+h*y+f*A,s[2]=m*M+d*R+_*S,s[5]=m*u+d*T+_*v,s[8]=m*p+d*y+_*A,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],i=e[1],r=e[2],s=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8];return t*a*h-t*o*l-i*s*h+i*o*c+r*s*l-r*a*c}invert(){const e=this.elements,t=e[0],i=e[1],r=e[2],s=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8],f=h*a-o*l,m=o*c-h*s,d=l*s-a*c,_=t*f+i*m+r*d;if(_===0)return this.set(0,0,0,0,0,0,0,0,0);const M=1/_;return e[0]=f*M,e[1]=(r*l-h*i)*M,e[2]=(o*i-r*a)*M,e[3]=m*M,e[4]=(h*t-r*c)*M,e[5]=(r*s-o*t)*M,e[6]=d*M,e[7]=(i*c-l*t)*M,e[8]=(a*t-i*s)*M,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,r,s,a,o){const c=Math.cos(s),l=Math.sin(s);return this.set(i*c,i*l,-i*(c*a+l*o)+a+e,-r*l,r*c,-r*(-l*a+c*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(Ls.makeScale(e,t)),this}rotate(e){return this.premultiply(Ls.makeRotation(-e)),this}translate(e,t){return this.premultiply(Ls.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,i=e.elements;for(let r=0;r<9;r++)if(t[r]!==i[r])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){const i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}}const Ls=new $e,ko=new $e().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),zo=new $e().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Ch(){const n={enabled:!0,workingColorSpace:Ji,spaces:{},convert:function(r,s,a){return this.enabled===!1||s===a||!s||!a||(this.spaces[s].transfer===gt&&(r.r=Xn(r.r),r.g=Xn(r.g),r.b=Xn(r.b)),this.spaces[s].primaries!==this.spaces[a].primaries&&(r.applyMatrix3(this.spaces[s].toXYZ),r.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===gt&&(r.r=Yi(r.r),r.g=Yi(r.g),r.b=Yi(r.b))),r},workingToColorSpace:function(r,s){return this.convert(r,this.workingColorSpace,s)},colorSpaceToWorking:function(r,s){return this.convert(r,s,this.workingColorSpace)},getPrimaries:function(r){return this.spaces[r].primaries},getTransfer:function(r){return r===si?ms:this.spaces[r].transfer},getToneMappingMode:function(r){return this.spaces[r].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(r,s=this.workingColorSpace){return r.fromArray(this.spaces[s].luminanceCoefficients)},define:function(r){Object.assign(this.spaces,r)},_getMatrix:function(r,s,a){return r.copy(this.spaces[s].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(r){return this.spaces[r].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(r=this.workingColorSpace){return this.spaces[r].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(r,s){return Cr("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),n.workingToColorSpace(r,s)},toWorkingColorSpace:function(r,s){return Cr("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),n.colorSpaceToWorking(r,s)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[Ji]:{primaries:e,whitePoint:i,transfer:ms,toXYZ:ko,fromXYZ:zo,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Dt},outputColorSpaceConfig:{drawingBufferColorSpace:Dt}},[Dt]:{primaries:e,whitePoint:i,transfer:gt,toXYZ:ko,fromXYZ:zo,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Dt}}}),n}const ot=Ch();function Xn(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Yi(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}let Ii;class Ph{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{Ii===void 0&&(Ii=_s("canvas")),Ii.width=e.width,Ii.height=e.height;const r=Ii.getContext("2d");e instanceof ImageData?r.putImageData(e,0,0):r.drawImage(e,0,0,e.width,e.height),i=Ii}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=_s("canvas");t.width=e.width,t.height=e.height;const i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);const r=i.getImageData(0,0,e.width,e.height),s=r.data;for(let a=0;a<s.length;a++)s[a]=Xn(s[a]/255)*255;return i.putImageData(r,0,0),t}else if(e.data){const t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(Xn(t[i]/255)*255):t[i]=Xn(t[i]);return{data:t,width:e.width,height:e.height}}else return qe("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let Lh=0;class _o{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Lh++}),this.uuid=Pr(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){const t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const i={uuid:this.uuid,url:""},r=this.data;if(r!==null){let s;if(Array.isArray(r)){s=[];for(let a=0,o=r.length;a<o;a++)r[a].isDataTexture?s.push(Ds(r[a].image)):s.push(Ds(r[a]))}else s=Ds(r);i.url=s}return t||(e.images[this.uuid]=i),i}}function Ds(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?Ph.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(qe("Texture: Unable to serialize Texture."),{})}let Dh=0;const Is=new B;class Gt extends tr{constructor(e=Gt.DEFAULT_IMAGE,t=Gt.DEFAULT_MAPPING,i=Gn,r=Gn,s=mn,a=wi,o=Mn,c=Rn,l=Gt.DEFAULT_ANISOTROPY,h=si){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Dh++}),this.uuid=Pr(),this.name="",this.source=new _o(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=r,this.magFilter=s,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new Ne(0,0),this.repeat=new Ne(1,1),this.center=new Ne(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new $e,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(Is).x}get height(){return this.source.getSize(Is).y}get depth(){return this.source.getSize(Is).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(const t in e){const i=e[t];if(i===void 0){qe(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}const r=this[t];if(r===void 0){qe(`Texture.setValues(): property '${t}' does not exist.`);continue}r&&i&&r.isVector2&&i.isVector2||r&&i&&r.isVector3&&i.isVector3||r&&i&&r.isMatrix3&&i.isMatrix3?r.copy(i):this[t]=i}}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Kl)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Tr:e.x=e.x-Math.floor(e.x);break;case Gn:e.x=e.x<0?0:1;break;case Ta:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Tr:e.y=e.y-Math.floor(e.y);break;case Gn:e.y=e.y<0?0:1;break;case Ta:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}Gt.DEFAULT_IMAGE=null;Gt.DEFAULT_MAPPING=Kl;Gt.DEFAULT_ANISOTROPY=1;class Rt{constructor(e=0,t=0,i=0,r=1){Rt.prototype.isVector4=!0,this.x=e,this.y=t,this.z=i,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,r){return this.x=e,this.y=t,this.z=i,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,i=this.y,r=this.z,s=this.w,a=e.elements;return this.x=a[0]*t+a[4]*i+a[8]*r+a[12]*s,this.y=a[1]*t+a[5]*i+a[9]*r+a[13]*s,this.z=a[2]*t+a[6]*i+a[10]*r+a[14]*s,this.w=a[3]*t+a[7]*i+a[11]*r+a[15]*s,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,r,s;const c=e.elements,l=c[0],h=c[4],f=c[8],m=c[1],d=c[5],_=c[9],M=c[2],u=c[6],p=c[10];if(Math.abs(h-m)<.01&&Math.abs(f-M)<.01&&Math.abs(_-u)<.01){if(Math.abs(h+m)<.1&&Math.abs(f+M)<.1&&Math.abs(_+u)<.1&&Math.abs(l+d+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const T=(l+1)/2,y=(d+1)/2,S=(p+1)/2,v=(h+m)/4,A=(f+M)/4,g=(_+u)/4;return T>y&&T>S?T<.01?(i=0,r=.707106781,s=.707106781):(i=Math.sqrt(T),r=v/i,s=A/i):y>S?y<.01?(i=.707106781,r=0,s=.707106781):(r=Math.sqrt(y),i=v/r,s=g/r):S<.01?(i=.707106781,r=.707106781,s=0):(s=Math.sqrt(S),i=A/s,r=g/s),this.set(i,r,s,t),this}let R=Math.sqrt((u-_)*(u-_)+(f-M)*(f-M)+(m-h)*(m-h));return Math.abs(R)<.001&&(R=1),this.x=(u-_)/R,this.y=(f-M)/R,this.z=(m-h)/R,this.w=Math.acos((l+d+p-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Ze(this.x,e.x,t.x),this.y=Ze(this.y,e.y,t.y),this.z=Ze(this.z,e.z,t.z),this.w=Ze(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Ze(this.x,e,t),this.y=Ze(this.y,e,t),this.z=Ze(this.z,e,t),this.w=Ze(this.w,e,t),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Ze(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class Ih extends tr{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:mn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new Rt(0,0,e,t),this.scissorTest=!1,this.viewport=new Rt(0,0,e,t);const r={width:e,height:t,depth:i.depth},s=new Gt(r);this.textures=[];const a=i.count;for(let o=0;o<a;o++)this.textures[o]=s.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview}_setTextureOptions(e={}){const t={minFilter:mn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let r=0,s=this.textures.length;r<s;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=i,this.textures[r].isData3DTexture!==!0&&(this.textures[r].isArrayTexture=this.textures[r].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;const r=Object.assign({},e.textures[t].image);this.textures[t].source=new _o(r)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Ci extends Ih{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}}class lc extends Gt{constructor(e=null,t=1,i=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:r},this.magFilter=ln,this.minFilter=ln,this.wrapR=Gn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class Uh extends Gt{constructor(e=null,t=1,i=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:r},this.magFilter=ln,this.minFilter=ln,this.wrapR=Gn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class ci{constructor(e=new B(1/0,1/0,1/0),t=new B(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(gn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(gn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const i=gn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const i=e.geometry;if(i!==void 0){const s=i.getAttribute("position");if(t===!0&&s!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=s.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,gn):gn.fromBufferAttribute(s,a),gn.applyMatrix4(e.matrixWorld),this.expandByPoint(gn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Dr.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Dr.copy(i.boundingBox)),Dr.applyMatrix4(e.matrixWorld),this.union(Dr)}const r=e.children;for(let s=0,a=r.length;s<a;s++)this.expandByObject(r[s],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,gn),gn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(cr),Ir.subVectors(this.max,cr),Ui.subVectors(e.a,cr),Ni.subVectors(e.b,cr),Fi.subVectors(e.c,cr),$n.subVectors(Ni,Ui),Kn.subVectors(Fi,Ni),mi.subVectors(Ui,Fi);let t=[0,-$n.z,$n.y,0,-Kn.z,Kn.y,0,-mi.z,mi.y,$n.z,0,-$n.x,Kn.z,0,-Kn.x,mi.z,0,-mi.x,-$n.y,$n.x,0,-Kn.y,Kn.x,0,-mi.y,mi.x,0];return!Us(t,Ui,Ni,Fi,Ir)||(t=[1,0,0,0,1,0,0,0,1],!Us(t,Ui,Ni,Fi,Ir))?!1:(Ur.crossVectors($n,Kn),t=[Ur.x,Ur.y,Ur.z],Us(t,Ui,Ni,Fi,Ir))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,gn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(gn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(In[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),In[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),In[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),In[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),In[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),In[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),In[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),In[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(In),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}}const In=[new B,new B,new B,new B,new B,new B,new B,new B],gn=new B,Dr=new ci,Ui=new B,Ni=new B,Fi=new B,$n=new B,Kn=new B,mi=new B,cr=new B,Ir=new B,Ur=new B,gi=new B;function Us(n,e,t,i,r){for(let s=0,a=n.length-3;s<=a;s+=3){gi.fromArray(n,s);const o=r.x*Math.abs(gi.x)+r.y*Math.abs(gi.y)+r.z*Math.abs(gi.z),c=e.dot(gi),l=t.dot(gi),h=i.dot(gi);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>o)return!1}return!0}const Nh=new ci,hr=new B,Ns=new B;class bs{constructor(e=new B,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const i=this.center;t!==void 0?i.copy(t):Nh.setFromPoints(e).getCenter(i);let r=0;for(let s=0,a=e.length;s<a;s++)r=Math.max(r,i.distanceToSquared(e[s]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;hr.subVectors(e,this.center);const t=hr.lengthSq();if(t>this.radius*this.radius){const i=Math.sqrt(t),r=(i-this.radius)*.5;this.center.addScaledVector(hr,r/i),this.radius+=r}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Ns.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(hr.copy(e.center).add(Ns)),this.expandByPoint(hr.copy(e.center).sub(Ns))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}}const Un=new B,Fs=new B,Nr=new B,Jn=new B,Os=new B,Fr=new B,Bs=new B;class vo{constructor(e=new B,t=new B(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Un)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=Un.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Un.copy(this.origin).addScaledVector(this.direction,t),Un.distanceToSquared(e))}distanceSqToSegment(e,t,i,r){Fs.copy(e).add(t).multiplyScalar(.5),Nr.copy(t).sub(e).normalize(),Jn.copy(this.origin).sub(Fs);const s=e.distanceTo(t)*.5,a=-this.direction.dot(Nr),o=Jn.dot(this.direction),c=-Jn.dot(Nr),l=Jn.lengthSq(),h=Math.abs(1-a*a);let f,m,d,_;if(h>0)if(f=a*c-o,m=a*o-c,_=s*h,f>=0)if(m>=-_)if(m<=_){const M=1/h;f*=M,m*=M,d=f*(f+a*m+2*o)+m*(a*f+m+2*c)+l}else m=s,f=Math.max(0,-(a*m+o)),d=-f*f+m*(m+2*c)+l;else m=-s,f=Math.max(0,-(a*m+o)),d=-f*f+m*(m+2*c)+l;else m<=-_?(f=Math.max(0,-(-a*s+o)),m=f>0?-s:Math.min(Math.max(-s,-c),s),d=-f*f+m*(m+2*c)+l):m<=_?(f=0,m=Math.min(Math.max(-s,-c),s),d=m*(m+2*c)+l):(f=Math.max(0,-(a*s+o)),m=f>0?s:Math.min(Math.max(-s,-c),s),d=-f*f+m*(m+2*c)+l);else m=a>0?-s:s,f=Math.max(0,-(a*m+o)),d=-f*f+m*(m+2*c)+l;return i&&i.copy(this.origin).addScaledVector(this.direction,f),r&&r.copy(Fs).addScaledVector(Nr,m),d}intersectSphere(e,t){Un.subVectors(e.center,this.origin);const i=Un.dot(this.direction),r=Un.dot(Un)-i*i,s=e.radius*e.radius;if(r>s)return null;const a=Math.sqrt(s-r),o=i-a,c=i+a;return c<0?null:o<0?this.at(c,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){const i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,r,s,a,o,c;const l=1/this.direction.x,h=1/this.direction.y,f=1/this.direction.z,m=this.origin;return l>=0?(i=(e.min.x-m.x)*l,r=(e.max.x-m.x)*l):(i=(e.max.x-m.x)*l,r=(e.min.x-m.x)*l),h>=0?(s=(e.min.y-m.y)*h,a=(e.max.y-m.y)*h):(s=(e.max.y-m.y)*h,a=(e.min.y-m.y)*h),i>a||s>r||((s>i||isNaN(i))&&(i=s),(a<r||isNaN(r))&&(r=a),f>=0?(o=(e.min.z-m.z)*f,c=(e.max.z-m.z)*f):(o=(e.max.z-m.z)*f,c=(e.min.z-m.z)*f),i>c||o>r)||((o>i||i!==i)&&(i=o),(c<r||r!==r)&&(r=c),r<0)?null:this.at(i>=0?i:r,t)}intersectsBox(e){return this.intersectBox(e,Un)!==null}intersectTriangle(e,t,i,r,s){Os.subVectors(t,e),Fr.subVectors(i,e),Bs.crossVectors(Os,Fr);let a=this.direction.dot(Bs),o;if(a>0){if(r)return null;o=1}else if(a<0)o=-1,a=-a;else return null;Jn.subVectors(this.origin,e);const c=o*this.direction.dot(Fr.crossVectors(Jn,Fr));if(c<0)return null;const l=o*this.direction.dot(Os.cross(Jn));if(l<0||c+l>a)return null;const h=-o*Jn.dot(Bs);return h<0?null:this.at(h/a,s)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Mt{constructor(e,t,i,r,s,a,o,c,l,h,f,m,d,_,M,u){Mt.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,r,s,a,o,c,l,h,f,m,d,_,M,u)}set(e,t,i,r,s,a,o,c,l,h,f,m,d,_,M,u){const p=this.elements;return p[0]=e,p[4]=t,p[8]=i,p[12]=r,p[1]=s,p[5]=a,p[9]=o,p[13]=c,p[2]=l,p[6]=h,p[10]=f,p[14]=m,p[3]=d,p[7]=_,p[11]=M,p[15]=u,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Mt().fromArray(this.elements)}copy(e){const t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){const t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){const t=this.elements,i=e.elements,r=1/Oi.setFromMatrixColumn(e,0).length(),s=1/Oi.setFromMatrixColumn(e,1).length(),a=1/Oi.setFromMatrixColumn(e,2).length();return t[0]=i[0]*r,t[1]=i[1]*r,t[2]=i[2]*r,t[3]=0,t[4]=i[4]*s,t[5]=i[5]*s,t[6]=i[6]*s,t[7]=0,t[8]=i[8]*a,t[9]=i[9]*a,t[10]=i[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,i=e.x,r=e.y,s=e.z,a=Math.cos(i),o=Math.sin(i),c=Math.cos(r),l=Math.sin(r),h=Math.cos(s),f=Math.sin(s);if(e.order==="XYZ"){const m=a*h,d=a*f,_=o*h,M=o*f;t[0]=c*h,t[4]=-c*f,t[8]=l,t[1]=d+_*l,t[5]=m-M*l,t[9]=-o*c,t[2]=M-m*l,t[6]=_+d*l,t[10]=a*c}else if(e.order==="YXZ"){const m=c*h,d=c*f,_=l*h,M=l*f;t[0]=m+M*o,t[4]=_*o-d,t[8]=a*l,t[1]=a*f,t[5]=a*h,t[9]=-o,t[2]=d*o-_,t[6]=M+m*o,t[10]=a*c}else if(e.order==="ZXY"){const m=c*h,d=c*f,_=l*h,M=l*f;t[0]=m-M*o,t[4]=-a*f,t[8]=_+d*o,t[1]=d+_*o,t[5]=a*h,t[9]=M-m*o,t[2]=-a*l,t[6]=o,t[10]=a*c}else if(e.order==="ZYX"){const m=a*h,d=a*f,_=o*h,M=o*f;t[0]=c*h,t[4]=_*l-d,t[8]=m*l+M,t[1]=c*f,t[5]=M*l+m,t[9]=d*l-_,t[2]=-l,t[6]=o*c,t[10]=a*c}else if(e.order==="YZX"){const m=a*c,d=a*l,_=o*c,M=o*l;t[0]=c*h,t[4]=M-m*f,t[8]=_*f+d,t[1]=f,t[5]=a*h,t[9]=-o*h,t[2]=-l*h,t[6]=d*f+_,t[10]=m-M*f}else if(e.order==="XZY"){const m=a*c,d=a*l,_=o*c,M=o*l;t[0]=c*h,t[4]=-f,t[8]=l*h,t[1]=m*f+M,t[5]=a*h,t[9]=d*f-_,t[2]=_*f-d,t[6]=o*h,t[10]=M*f+m}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Fh,e,Oh)}lookAt(e,t,i){const r=this.elements;return sn.subVectors(e,t),sn.lengthSq()===0&&(sn.z=1),sn.normalize(),Zn.crossVectors(i,sn),Zn.lengthSq()===0&&(Math.abs(i.z)===1?sn.x+=1e-4:sn.z+=1e-4,sn.normalize(),Zn.crossVectors(i,sn)),Zn.normalize(),Or.crossVectors(sn,Zn),r[0]=Zn.x,r[4]=Or.x,r[8]=sn.x,r[1]=Zn.y,r[5]=Or.y,r[9]=sn.y,r[2]=Zn.z,r[6]=Or.z,r[10]=sn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const i=e.elements,r=t.elements,s=this.elements,a=i[0],o=i[4],c=i[8],l=i[12],h=i[1],f=i[5],m=i[9],d=i[13],_=i[2],M=i[6],u=i[10],p=i[14],R=i[3],T=i[7],y=i[11],S=i[15],v=r[0],A=r[4],g=r[8],E=r[12],x=r[1],C=r[5],D=r[9],L=r[13],k=r[2],H=r[6],F=r[10],Q=r[14],O=r[3],ee=r[7],re=r[11],be=r[15];return s[0]=a*v+o*x+c*k+l*O,s[4]=a*A+o*C+c*H+l*ee,s[8]=a*g+o*D+c*F+l*re,s[12]=a*E+o*L+c*Q+l*be,s[1]=h*v+f*x+m*k+d*O,s[5]=h*A+f*C+m*H+d*ee,s[9]=h*g+f*D+m*F+d*re,s[13]=h*E+f*L+m*Q+d*be,s[2]=_*v+M*x+u*k+p*O,s[6]=_*A+M*C+u*H+p*ee,s[10]=_*g+M*D+u*F+p*re,s[14]=_*E+M*L+u*Q+p*be,s[3]=R*v+T*x+y*k+S*O,s[7]=R*A+T*C+y*H+S*ee,s[11]=R*g+T*D+y*F+S*re,s[15]=R*E+T*L+y*Q+S*be,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],i=e[4],r=e[8],s=e[12],a=e[1],o=e[5],c=e[9],l=e[13],h=e[2],f=e[6],m=e[10],d=e[14],_=e[3],M=e[7],u=e[11],p=e[15];return _*(+s*c*f-r*l*f-s*o*m+i*l*m+r*o*d-i*c*d)+M*(+t*c*d-t*l*m+s*a*m-r*a*d+r*l*h-s*c*h)+u*(+t*l*f-t*o*d-s*a*f+i*a*d+s*o*h-i*l*h)+p*(-r*o*h-t*c*f+t*o*m+r*a*f-i*a*m+i*c*h)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){const r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=i),this}invert(){const e=this.elements,t=e[0],i=e[1],r=e[2],s=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8],f=e[9],m=e[10],d=e[11],_=e[12],M=e[13],u=e[14],p=e[15],R=f*u*l-M*m*l+M*c*d-o*u*d-f*c*p+o*m*p,T=_*m*l-h*u*l-_*c*d+a*u*d+h*c*p-a*m*p,y=h*M*l-_*f*l+_*o*d-a*M*d-h*o*p+a*f*p,S=_*f*c-h*M*c-_*o*m+a*M*m+h*o*u-a*f*u,v=t*R+i*T+r*y+s*S;if(v===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const A=1/v;return e[0]=R*A,e[1]=(M*m*s-f*u*s-M*r*d+i*u*d+f*r*p-i*m*p)*A,e[2]=(o*u*s-M*c*s+M*r*l-i*u*l-o*r*p+i*c*p)*A,e[3]=(f*c*s-o*m*s-f*r*l+i*m*l+o*r*d-i*c*d)*A,e[4]=T*A,e[5]=(h*u*s-_*m*s+_*r*d-t*u*d-h*r*p+t*m*p)*A,e[6]=(_*c*s-a*u*s-_*r*l+t*u*l+a*r*p-t*c*p)*A,e[7]=(a*m*s-h*c*s+h*r*l-t*m*l-a*r*d+t*c*d)*A,e[8]=y*A,e[9]=(_*f*s-h*M*s-_*i*d+t*M*d+h*i*p-t*f*p)*A,e[10]=(a*M*s-_*o*s+_*i*l-t*M*l-a*i*p+t*o*p)*A,e[11]=(h*o*s-a*f*s-h*i*l+t*f*l+a*i*d-t*o*d)*A,e[12]=S*A,e[13]=(h*M*r-_*f*r+_*i*m-t*M*m-h*i*u+t*f*u)*A,e[14]=(_*o*r-a*M*r-_*i*c+t*M*c+a*i*u-t*o*u)*A,e[15]=(a*f*r-h*o*r+h*i*c-t*f*c-a*i*m+t*o*m)*A,this}scale(e){const t=this.elements,i=e.x,r=e.y,s=e.z;return t[0]*=i,t[4]*=r,t[8]*=s,t[1]*=i,t[5]*=r,t[9]*=s,t[2]*=i,t[6]*=r,t[10]*=s,t[3]*=i,t[7]*=r,t[11]*=s,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,r))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const i=Math.cos(t),r=Math.sin(t),s=1-i,a=e.x,o=e.y,c=e.z,l=s*a,h=s*o;return this.set(l*a+i,l*o-r*c,l*c+r*o,0,l*o+r*c,h*o+i,h*c-r*a,0,l*c-r*o,h*c+r*a,s*c*c+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,r,s,a){return this.set(1,i,s,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,i){const r=this.elements,s=t._x,a=t._y,o=t._z,c=t._w,l=s+s,h=a+a,f=o+o,m=s*l,d=s*h,_=s*f,M=a*h,u=a*f,p=o*f,R=c*l,T=c*h,y=c*f,S=i.x,v=i.y,A=i.z;return r[0]=(1-(M+p))*S,r[1]=(d+y)*S,r[2]=(_-T)*S,r[3]=0,r[4]=(d-y)*v,r[5]=(1-(m+p))*v,r[6]=(u+R)*v,r[7]=0,r[8]=(_+T)*A,r[9]=(u-R)*A,r[10]=(1-(m+M))*A,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,i){const r=this.elements;let s=Oi.set(r[0],r[1],r[2]).length();const a=Oi.set(r[4],r[5],r[6]).length(),o=Oi.set(r[8],r[9],r[10]).length();this.determinant()<0&&(s=-s),e.x=r[12],e.y=r[13],e.z=r[14],_n.copy(this);const l=1/s,h=1/a,f=1/o;return _n.elements[0]*=l,_n.elements[1]*=l,_n.elements[2]*=l,_n.elements[4]*=h,_n.elements[5]*=h,_n.elements[6]*=h,_n.elements[8]*=f,_n.elements[9]*=f,_n.elements[10]*=f,t.setFromRotationMatrix(_n),i.x=s,i.y=a,i.z=o,this}makePerspective(e,t,i,r,s,a,o=An,c=!1){const l=this.elements,h=2*s/(t-e),f=2*s/(i-r),m=(t+e)/(t-e),d=(i+r)/(i-r);let _,M;if(c)_=s/(a-s),M=a*s/(a-s);else if(o===An)_=-(a+s)/(a-s),M=-2*a*s/(a-s);else if(o===gs)_=-a/(a-s),M=-a*s/(a-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=h,l[4]=0,l[8]=m,l[12]=0,l[1]=0,l[5]=f,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=_,l[14]=M,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,i,r,s,a,o=An,c=!1){const l=this.elements,h=2/(t-e),f=2/(i-r),m=-(t+e)/(t-e),d=-(i+r)/(i-r);let _,M;if(c)_=1/(a-s),M=a/(a-s);else if(o===An)_=-2/(a-s),M=-(a+s)/(a-s);else if(o===gs)_=-1/(a-s),M=-s/(a-s);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=h,l[4]=0,l[8]=0,l[12]=m,l[1]=0,l[5]=f,l[9]=0,l[13]=d,l[2]=0,l[6]=0,l[10]=_,l[14]=M,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){const t=this.elements,i=e.elements;for(let r=0;r<16;r++)if(t[r]!==i[r])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){const i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}}const Oi=new B,_n=new Mt,Fh=new B(0,0,0),Oh=new B(1,1,1),Zn=new B,Or=new B,sn=new B,Vo=new Mt,Go=new nr;class Cn{constructor(e=0,t=0,i=0,r=Cn.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=r}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,r=this._order){return this._x=e,this._y=t,this._z=i,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){const r=e.elements,s=r[0],a=r[4],o=r[8],c=r[1],l=r[5],h=r[9],f=r[2],m=r[6],d=r[10];switch(t){case"XYZ":this._y=Math.asin(Ze(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-a,s)):(this._x=Math.atan2(m,l),this._z=0);break;case"YXZ":this._x=Math.asin(-Ze(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-f,s),this._z=0);break;case"ZXY":this._x=Math.asin(Ze(m,-1,1)),Math.abs(m)<.9999999?(this._y=Math.atan2(-f,d),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(c,s));break;case"ZYX":this._y=Math.asin(-Ze(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(m,d),this._z=Math.atan2(c,s)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(Ze(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-f,s)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-Ze(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(m,l),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-h,d),this._y=0);break;default:qe("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return Vo.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Vo,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Go.setFromEuler(this),this.setFromQuaternion(Go,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Cn.DEFAULT_ORDER="XYZ";class xo{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let Bh=0;const Ho=new B,Bi=new nr,Nn=new Mt,Br=new B,fr=new B,kh=new B,zh=new nr,Wo=new B(1,0,0),Xo=new B(0,1,0),qo=new B(0,0,1),Yo={type:"added"},Vh={type:"removed"},ki={type:"childadded",child:null},ks={type:"childremoved",child:null};class Bt extends tr{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Bh++}),this.uuid=Pr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Bt.DEFAULT_UP.clone();const e=new B,t=new Cn,i=new nr,r=new B(1,1,1);function s(){i.setFromEuler(t,!1)}function a(){t.setFromQuaternion(i,void 0,!1)}t._onChange(s),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:r},modelViewMatrix:{value:new Mt},normalMatrix:{value:new $e}}),this.matrix=new Mt,this.matrixWorld=new Mt,this.matrixAutoUpdate=Bt.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Bt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new xo,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Bi.setFromAxisAngle(e,t),this.quaternion.multiply(Bi),this}rotateOnWorldAxis(e,t){return Bi.setFromAxisAngle(e,t),this.quaternion.premultiply(Bi),this}rotateX(e){return this.rotateOnAxis(Wo,e)}rotateY(e){return this.rotateOnAxis(Xo,e)}rotateZ(e){return this.rotateOnAxis(qo,e)}translateOnAxis(e,t){return Ho.copy(e).applyQuaternion(this.quaternion),this.position.add(Ho.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Wo,e)}translateY(e){return this.translateOnAxis(Xo,e)}translateZ(e){return this.translateOnAxis(qo,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Nn.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?Br.copy(e):Br.set(e,t,i);const r=this.parent;this.updateWorldMatrix(!0,!1),fr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Nn.lookAt(fr,Br,this.up):Nn.lookAt(Br,fr,this.up),this.quaternion.setFromRotationMatrix(Nn),r&&(Nn.extractRotation(r.matrixWorld),Bi.setFromRotationMatrix(Nn),this.quaternion.premultiply(Bi.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(wt("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Yo),ki.child=e,this.dispatchEvent(ki),ki.child=null):wt("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Vh),ks.child=e,this.dispatchEvent(ks),ks.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Nn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Nn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Nn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Yo),ki.child=e,this.dispatchEvent(ki),ki.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,r=this.children.length;i<r;i++){const a=this.children[i].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);const r=this.children;for(let s=0,a=r.length;s<a;s++)r[s].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(fr,e,kh),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(fr,zh,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);const t=this.children;for(let i=0,r=t.length;i<r;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let i=0,r=t.length;i<r;i++)t[i].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let i=0,r=t.length;i<r;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t){const i=this.parent;if(e===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){const r=this.children;for(let s=0,a=r.length;s<a;s++)r[s].updateWorldMatrix(!1,!0)}}toJSON(e){const t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const r={};r.uuid=this.uuid,r.type=this.type,this.name!==""&&(r.name=this.name),this.castShadow===!0&&(r.castShadow=!0),this.receiveShadow===!0&&(r.receiveShadow=!0),this.visible===!1&&(r.visible=!1),this.frustumCulled===!1&&(r.frustumCulled=!1),this.renderOrder!==0&&(r.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(r.matrixAutoUpdate=!1),this.isInstancedMesh&&(r.type="InstancedMesh",r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type="BatchedMesh",r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(o=>({...o})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function s(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=s(e.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const c=o.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){const f=c[l];s(e.shapes,f)}else s(e.shapes,c)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(s(e.materials,this.material[c]));r.material=o}else r.material=s(e.materials,this.material);if(this.children.length>0){r.children=[];for(let o=0;o<this.children.length;o++)r.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let o=0;o<this.animations.length;o++){const c=this.animations[o];r.animations.push(s(e.animations,c))}}if(t){const o=a(e.geometries),c=a(e.materials),l=a(e.textures),h=a(e.images),f=a(e.shapes),m=a(e.skeletons),d=a(e.animations),_=a(e.nodes);o.length>0&&(i.geometries=o),c.length>0&&(i.materials=c),l.length>0&&(i.textures=l),h.length>0&&(i.images=h),f.length>0&&(i.shapes=f),m.length>0&&(i.skeletons=m),d.length>0&&(i.animations=d),_.length>0&&(i.nodes=_)}return i.object=r,i;function a(o){const c=[];for(const l in o){const h=o[l];delete h.metadata,c.push(h)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){const r=e.children[i];this.add(r.clone())}return this}}Bt.DEFAULT_UP=new B(0,1,0);Bt.DEFAULT_MATRIX_AUTO_UPDATE=!0;Bt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const vn=new B,Fn=new B,zs=new B,On=new B,zi=new B,Vi=new B,jo=new B,Vs=new B,Gs=new B,Hs=new B,Ws=new Rt,Xs=new Rt,qs=new Rt;class bn{constructor(e=new B,t=new B,i=new B){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,r){r.subVectors(i,t),vn.subVectors(e,t),r.cross(vn);const s=r.lengthSq();return s>0?r.multiplyScalar(1/Math.sqrt(s)):r.set(0,0,0)}static getBarycoord(e,t,i,r,s){vn.subVectors(r,t),Fn.subVectors(i,t),zs.subVectors(e,t);const a=vn.dot(vn),o=vn.dot(Fn),c=vn.dot(zs),l=Fn.dot(Fn),h=Fn.dot(zs),f=a*l-o*o;if(f===0)return s.set(0,0,0),null;const m=1/f,d=(l*c-o*h)*m,_=(a*h-o*c)*m;return s.set(1-d-_,_,d)}static containsPoint(e,t,i,r){return this.getBarycoord(e,t,i,r,On)===null?!1:On.x>=0&&On.y>=0&&On.x+On.y<=1}static getInterpolation(e,t,i,r,s,a,o,c){return this.getBarycoord(e,t,i,r,On)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(s,On.x),c.addScaledVector(a,On.y),c.addScaledVector(o,On.z),c)}static getInterpolatedAttribute(e,t,i,r,s,a){return Ws.setScalar(0),Xs.setScalar(0),qs.setScalar(0),Ws.fromBufferAttribute(e,t),Xs.fromBufferAttribute(e,i),qs.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(Ws,s.x),a.addScaledVector(Xs,s.y),a.addScaledVector(qs,s.z),a}static isFrontFacing(e,t,i,r){return vn.subVectors(i,t),Fn.subVectors(e,t),vn.cross(Fn).dot(r)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,r){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,i,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return vn.subVectors(this.c,this.b),Fn.subVectors(this.a,this.b),vn.cross(Fn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return bn.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return bn.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,r,s){return bn.getInterpolation(e,this.a,this.b,this.c,t,i,r,s)}containsPoint(e){return bn.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return bn.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const i=this.a,r=this.b,s=this.c;let a,o;zi.subVectors(r,i),Vi.subVectors(s,i),Vs.subVectors(e,i);const c=zi.dot(Vs),l=Vi.dot(Vs);if(c<=0&&l<=0)return t.copy(i);Gs.subVectors(e,r);const h=zi.dot(Gs),f=Vi.dot(Gs);if(h>=0&&f<=h)return t.copy(r);const m=c*f-h*l;if(m<=0&&c>=0&&h<=0)return a=c/(c-h),t.copy(i).addScaledVector(zi,a);Hs.subVectors(e,s);const d=zi.dot(Hs),_=Vi.dot(Hs);if(_>=0&&d<=_)return t.copy(s);const M=d*l-c*_;if(M<=0&&l>=0&&_<=0)return o=l/(l-_),t.copy(i).addScaledVector(Vi,o);const u=h*_-d*f;if(u<=0&&f-h>=0&&d-_>=0)return jo.subVectors(s,r),o=(f-h)/(f-h+(d-_)),t.copy(r).addScaledVector(jo,o);const p=1/(u+M+m);return a=M*p,o=m*p,t.copy(i).addScaledVector(zi,a).addScaledVector(Vi,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}const cc={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Qn={h:0,s:0,l:0},kr={h:0,s:0,l:0};function Ys(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}class Ge{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){const r=e;r&&r.isColor?this.copy(r):typeof r=="number"?this.setHex(r):typeof r=="string"&&this.setStyle(r)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Dt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,ot.colorSpaceToWorking(this,t),this}setRGB(e,t,i,r=ot.workingColorSpace){return this.r=e,this.g=t,this.b=i,ot.colorSpaceToWorking(this,r),this}setHSL(e,t,i,r=ot.workingColorSpace){if(e=Rh(e,1),t=Ze(t,0,1),i=Ze(i,0,1),t===0)this.r=this.g=this.b=i;else{const s=i<=.5?i*(1+t):i+t-i*t,a=2*i-s;this.r=Ys(a,s,e+1/3),this.g=Ys(a,s,e),this.b=Ys(a,s,e-1/3)}return ot.colorSpaceToWorking(this,r),this}setStyle(e,t=Dt){function i(s){s!==void 0&&parseFloat(s)<1&&qe("Color: Alpha component of "+e+" will be ignored.")}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let s;const a=r[1],o=r[2];switch(a){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,t);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,t);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,t);break;default:qe("Color: Unknown color model "+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){const s=r[1],a=s.length;if(a===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(s,16),t);qe("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Dt){const i=cc[e.toLowerCase()];return i!==void 0?this.setHex(i,t):qe("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Xn(e.r),this.g=Xn(e.g),this.b=Xn(e.b),this}copyLinearToSRGB(e){return this.r=Yi(e.r),this.g=Yi(e.g),this.b=Yi(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Dt){return ot.workingToColorSpace(zt.copy(this),e),Math.round(Ze(zt.r*255,0,255))*65536+Math.round(Ze(zt.g*255,0,255))*256+Math.round(Ze(zt.b*255,0,255))}getHexString(e=Dt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=ot.workingColorSpace){ot.workingToColorSpace(zt.copy(this),t);const i=zt.r,r=zt.g,s=zt.b,a=Math.max(i,r,s),o=Math.min(i,r,s);let c,l;const h=(o+a)/2;if(o===a)c=0,l=0;else{const f=a-o;switch(l=h<=.5?f/(a+o):f/(2-a-o),a){case i:c=(r-s)/f+(r<s?6:0);break;case r:c=(s-i)/f+2;break;case s:c=(i-r)/f+4;break}c/=6}return e.h=c,e.s=l,e.l=h,e}getRGB(e,t=ot.workingColorSpace){return ot.workingToColorSpace(zt.copy(this),t),e.r=zt.r,e.g=zt.g,e.b=zt.b,e}getStyle(e=Dt){ot.workingToColorSpace(zt.copy(this),e);const t=zt.r,i=zt.g,r=zt.b;return e!==Dt?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${r.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(r*255)})`}offsetHSL(e,t,i){return this.getHSL(Qn),this.setHSL(Qn.h+e,Qn.s+t,Qn.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(Qn),e.getHSL(kr);const i=Cs(Qn.h,kr.h,t),r=Cs(Qn.s,kr.s,t),s=Cs(Qn.l,kr.l,t);return this.setHSL(i,r,s),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,i=this.g,r=this.b,s=e.elements;return this.r=s[0]*t+s[3]*i+s[6]*r,this.g=s[1]*t+s[4]*i+s[7]*r,this.b=s[2]*t+s[5]*i+s[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const zt=new Ge;Ge.NAMES=cc;let Gh=0;class ir extends tr{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Gh++}),this.uuid=Pr(),this.name="",this.type="Material",this.blending=qi,this.side=hi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=pa,this.blendDst=yr,this.blendEquation=Ei,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ge(0,0,0),this.blendAlpha=0,this.depthFunc=ji,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Io,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Di,this.stencilZFail=Di,this.stencilZPass=Di,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const i=e[t];if(i===void 0){qe(`Material: parameter '${t}' has value of undefined.`);continue}const r=this[t];if(r===void 0){qe(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}r&&r.isColor?r.set(i):r&&r.isVector3&&i&&i.isVector3?r.copy(i):this[t]=i}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==qi&&(i.blending=this.blending),this.side!==hi&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==pa&&(i.blendSrc=this.blendSrc),this.blendDst!==yr&&(i.blendDst=this.blendDst),this.blendEquation!==Ei&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==ji&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Io&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Di&&(i.stencilFail=this.stencilFail),this.stencilZFail!==Di&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==Di&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function r(s){const a=[];for(const o in s){const c=s[o];delete c.metadata,a.push(c)}return a}if(t){const s=r(e.textures),a=r(e.images);s.length>0&&(i.textures=s),a.length>0&&(i.images=a)}return i}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let i=null;if(t!==null){const r=t.length;i=new Array(r);for(let s=0;s!==r;++s)i[s]=t[s].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}class ri extends ir{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ge(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Cn,this.combine=lo,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const It=new B,zr=new Ne;let Hh=0;class tn{constructor(e,t,i=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Hh++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=Uo,this.updateRanges=[],this.gpuType=Hn,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let r=0,s=this.itemSize;r<s;r++)this.array[e+r]=t.array[i+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)zr.fromBufferAttribute(this,t),zr.applyMatrix3(e),this.setXY(t,zr.x,zr.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)It.fromBufferAttribute(this,t),It.applyMatrix3(e),this.setXYZ(t,It.x,It.y,It.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)It.fromBufferAttribute(this,t),It.applyMatrix4(e),this.setXYZ(t,It.x,It.y,It.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)It.fromBufferAttribute(this,t),It.applyNormalMatrix(e),this.setXYZ(t,It.x,It.y,It.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)It.fromBufferAttribute(this,t),It.transformDirection(e),this.setXYZ(t,It.x,It.y,It.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=lr(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=Zt(i,this.array)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=lr(t,this.array)),t}setX(e,t){return this.normalized&&(t=Zt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=lr(t,this.array)),t}setY(e,t){return this.normalized&&(t=Zt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=lr(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Zt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=lr(t,this.array)),t}setW(e,t){return this.normalized&&(t=Zt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=Zt(t,this.array),i=Zt(i,this.array)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,r){return e*=this.itemSize,this.normalized&&(t=Zt(t,this.array),i=Zt(i,this.array),r=Zt(r,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=r,this}setXYZW(e,t,i,r,s){return e*=this.itemSize,this.normalized&&(t=Zt(t,this.array),i=Zt(i,this.array),r=Zt(r,this.array),s=Zt(s,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=r,this.array[e+3]=s,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Uo&&(e.usage=this.usage),e}}class hc extends tn{constructor(e,t,i){super(new Uint16Array(e),t,i)}}class fc extends tn{constructor(e,t,i){super(new Uint32Array(e),t,i)}}class wn extends tn{constructor(e,t,i){super(new Float32Array(e),t,i)}}let Wh=0;const fn=new Mt,js=new Bt,Gi=new B,an=new ci,ur=new ci,Ft=new B;class cn extends tr{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Wh++}),this.uuid=Pr(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(oc(e)?fc:hc)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const s=new $e().getNormalMatrix(e);i.applyNormalMatrix(s),i.needsUpdate=!0}const r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return fn.makeRotationFromQuaternion(e),this.applyMatrix4(fn),this}rotateX(e){return fn.makeRotationX(e),this.applyMatrix4(fn),this}rotateY(e){return fn.makeRotationY(e),this.applyMatrix4(fn),this}rotateZ(e){return fn.makeRotationZ(e),this.applyMatrix4(fn),this}translate(e,t,i){return fn.makeTranslation(e,t,i),this.applyMatrix4(fn),this}scale(e,t,i){return fn.makeScale(e,t,i),this.applyMatrix4(fn),this}lookAt(e){return js.lookAt(e),js.updateMatrix(),this.applyMatrix4(js.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Gi).negate(),this.translate(Gi.x,Gi.y,Gi.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const i=[];for(let r=0,s=e.length;r<s;r++){const a=e[r];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new wn(i,3))}else{const i=Math.min(e.length,t.count);for(let r=0;r<i;r++){const s=e[r];t.setXYZ(r,s.x,s.y,s.z||0)}e.length>t.count&&qe("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ci);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){wt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new B(-1/0,-1/0,-1/0),new B(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,r=t.length;i<r;i++){const s=t[i];an.setFromBufferAttribute(s),this.morphTargetsRelative?(Ft.addVectors(this.boundingBox.min,an.min),this.boundingBox.expandByPoint(Ft),Ft.addVectors(this.boundingBox.max,an.max),this.boundingBox.expandByPoint(Ft)):(this.boundingBox.expandByPoint(an.min),this.boundingBox.expandByPoint(an.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&wt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new bs);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){wt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new B,1/0);return}if(e){const i=this.boundingSphere.center;if(an.setFromBufferAttribute(e),t)for(let s=0,a=t.length;s<a;s++){const o=t[s];ur.setFromBufferAttribute(o),this.morphTargetsRelative?(Ft.addVectors(an.min,ur.min),an.expandByPoint(Ft),Ft.addVectors(an.max,ur.max),an.expandByPoint(Ft)):(an.expandByPoint(ur.min),an.expandByPoint(ur.max))}an.getCenter(i);let r=0;for(let s=0,a=e.count;s<a;s++)Ft.fromBufferAttribute(e,s),r=Math.max(r,i.distanceToSquared(Ft));if(t)for(let s=0,a=t.length;s<a;s++){const o=t[s],c=this.morphTargetsRelative;for(let l=0,h=o.count;l<h;l++)Ft.fromBufferAttribute(o,l),c&&(Gi.fromBufferAttribute(e,l),Ft.add(Gi)),r=Math.max(r,i.distanceToSquared(Ft))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&wt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){wt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=t.position,r=t.normal,s=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new tn(new Float32Array(4*i.count),4));const a=this.getAttribute("tangent"),o=[],c=[];for(let g=0;g<i.count;g++)o[g]=new B,c[g]=new B;const l=new B,h=new B,f=new B,m=new Ne,d=new Ne,_=new Ne,M=new B,u=new B;function p(g,E,x){l.fromBufferAttribute(i,g),h.fromBufferAttribute(i,E),f.fromBufferAttribute(i,x),m.fromBufferAttribute(s,g),d.fromBufferAttribute(s,E),_.fromBufferAttribute(s,x),h.sub(l),f.sub(l),d.sub(m),_.sub(m);const C=1/(d.x*_.y-_.x*d.y);isFinite(C)&&(M.copy(h).multiplyScalar(_.y).addScaledVector(f,-d.y).multiplyScalar(C),u.copy(f).multiplyScalar(d.x).addScaledVector(h,-_.x).multiplyScalar(C),o[g].add(M),o[E].add(M),o[x].add(M),c[g].add(u),c[E].add(u),c[x].add(u))}let R=this.groups;R.length===0&&(R=[{start:0,count:e.count}]);for(let g=0,E=R.length;g<E;++g){const x=R[g],C=x.start,D=x.count;for(let L=C,k=C+D;L<k;L+=3)p(e.getX(L+0),e.getX(L+1),e.getX(L+2))}const T=new B,y=new B,S=new B,v=new B;function A(g){S.fromBufferAttribute(r,g),v.copy(S);const E=o[g];T.copy(E),T.sub(S.multiplyScalar(S.dot(E))).normalize(),y.crossVectors(v,E);const C=y.dot(c[g])<0?-1:1;a.setXYZW(g,T.x,T.y,T.z,C)}for(let g=0,E=R.length;g<E;++g){const x=R[g],C=x.start,D=x.count;for(let L=C,k=C+D;L<k;L+=3)A(e.getX(L+0)),A(e.getX(L+1)),A(e.getX(L+2))}}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new tn(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let m=0,d=i.count;m<d;m++)i.setXYZ(m,0,0,0);const r=new B,s=new B,a=new B,o=new B,c=new B,l=new B,h=new B,f=new B;if(e)for(let m=0,d=e.count;m<d;m+=3){const _=e.getX(m+0),M=e.getX(m+1),u=e.getX(m+2);r.fromBufferAttribute(t,_),s.fromBufferAttribute(t,M),a.fromBufferAttribute(t,u),h.subVectors(a,s),f.subVectors(r,s),h.cross(f),o.fromBufferAttribute(i,_),c.fromBufferAttribute(i,M),l.fromBufferAttribute(i,u),o.add(h),c.add(h),l.add(h),i.setXYZ(_,o.x,o.y,o.z),i.setXYZ(M,c.x,c.y,c.z),i.setXYZ(u,l.x,l.y,l.z)}else for(let m=0,d=t.count;m<d;m+=3)r.fromBufferAttribute(t,m+0),s.fromBufferAttribute(t,m+1),a.fromBufferAttribute(t,m+2),h.subVectors(a,s),f.subVectors(r,s),h.cross(f),i.setXYZ(m+0,h.x,h.y,h.z),i.setXYZ(m+1,h.x,h.y,h.z),i.setXYZ(m+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)Ft.fromBufferAttribute(e,t),Ft.normalize(),e.setXYZ(t,Ft.x,Ft.y,Ft.z)}toNonIndexed(){function e(o,c){const l=o.array,h=o.itemSize,f=o.normalized,m=new l.constructor(c.length*h);let d=0,_=0;for(let M=0,u=c.length;M<u;M++){o.isInterleavedBufferAttribute?d=c[M]*o.data.stride+o.offset:d=c[M]*h;for(let p=0;p<h;p++)m[_++]=l[d++]}return new tn(m,h,f)}if(this.index===null)return qe("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new cn,i=this.index.array,r=this.attributes;for(const o in r){const c=r[o],l=e(c,i);t.setAttribute(o,l)}const s=this.morphAttributes;for(const o in s){const c=[],l=s[o];for(let h=0,f=l.length;h<f;h++){const m=l[h],d=e(m,i);c.push(d)}t.morphAttributes[o]=c}t.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,c=a.length;o<c;o++){const l=a[o];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){const e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){const c=this.parameters;for(const l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const i=this.attributes;for(const c in i){const l=i[c];e.data.attributes[c]=l.toJSON(e.data)}const r={};let s=!1;for(const c in this.morphAttributes){const l=this.morphAttributes[c],h=[];for(let f=0,m=l.length;f<m;f++){const d=l[f];h.push(d.toJSON(e.data))}h.length>0&&(r[c]=h,s=!0)}s&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const i=e.index;i!==null&&this.setIndex(i.clone());const r=e.attributes;for(const l in r){const h=r[l];this.setAttribute(l,h.clone(t))}const s=e.morphAttributes;for(const l in s){const h=[],f=s[l];for(let m=0,d=f.length;m<d;m++)h.push(f[m].clone(t));this.morphAttributes[l]=h}this.morphTargetsRelative=e.morphTargetsRelative;const a=e.groups;for(let l=0,h=a.length;l<h;l++){const f=a[l];this.addGroup(f.start,f.count,f.materialIndex)}const o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());const c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const $o=new Mt,_i=new vo,Vr=new bs,Ko=new B,Gr=new B,Hr=new B,Wr=new B,$s=new B,Xr=new B,Jo=new B,qr=new B;class bt extends Bt{constructor(e=new cn,t=new ri){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){const r=t[i[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=r.length;s<a;s++){const o=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}getVertexPosition(e,t){const i=this.geometry,r=i.attributes.position,s=i.morphAttributes.position,a=i.morphTargetsRelative;t.fromBufferAttribute(r,e);const o=this.morphTargetInfluences;if(s&&o){Xr.set(0,0,0);for(let c=0,l=s.length;c<l;c++){const h=o[c],f=s[c];h!==0&&($s.fromBufferAttribute(f,e),a?Xr.addScaledVector($s,h):Xr.addScaledVector($s.sub(t),h))}t.add(Xr)}return t}raycast(e,t){const i=this.geometry,r=this.material,s=this.matrixWorld;r!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Vr.copy(i.boundingSphere),Vr.applyMatrix4(s),_i.copy(e.ray).recast(e.near),!(Vr.containsPoint(_i.origin)===!1&&(_i.intersectSphere(Vr,Ko)===null||_i.origin.distanceToSquared(Ko)>(e.far-e.near)**2))&&($o.copy(s).invert(),_i.copy(e.ray).applyMatrix4($o),!(i.boundingBox!==null&&_i.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,_i)))}_computeIntersections(e,t,i){let r;const s=this.geometry,a=this.material,o=s.index,c=s.attributes.position,l=s.attributes.uv,h=s.attributes.uv1,f=s.attributes.normal,m=s.groups,d=s.drawRange;if(o!==null)if(Array.isArray(a))for(let _=0,M=m.length;_<M;_++){const u=m[_],p=a[u.materialIndex],R=Math.max(u.start,d.start),T=Math.min(o.count,Math.min(u.start+u.count,d.start+d.count));for(let y=R,S=T;y<S;y+=3){const v=o.getX(y),A=o.getX(y+1),g=o.getX(y+2);r=Yr(this,p,e,i,l,h,f,v,A,g),r&&(r.faceIndex=Math.floor(y/3),r.face.materialIndex=u.materialIndex,t.push(r))}}else{const _=Math.max(0,d.start),M=Math.min(o.count,d.start+d.count);for(let u=_,p=M;u<p;u+=3){const R=o.getX(u),T=o.getX(u+1),y=o.getX(u+2);r=Yr(this,a,e,i,l,h,f,R,T,y),r&&(r.faceIndex=Math.floor(u/3),t.push(r))}}else if(c!==void 0)if(Array.isArray(a))for(let _=0,M=m.length;_<M;_++){const u=m[_],p=a[u.materialIndex],R=Math.max(u.start,d.start),T=Math.min(c.count,Math.min(u.start+u.count,d.start+d.count));for(let y=R,S=T;y<S;y+=3){const v=y,A=y+1,g=y+2;r=Yr(this,p,e,i,l,h,f,v,A,g),r&&(r.faceIndex=Math.floor(y/3),r.face.materialIndex=u.materialIndex,t.push(r))}}else{const _=Math.max(0,d.start),M=Math.min(c.count,d.start+d.count);for(let u=_,p=M;u<p;u+=3){const R=u,T=u+1,y=u+2;r=Yr(this,a,e,i,l,h,f,R,T,y),r&&(r.faceIndex=Math.floor(u/3),t.push(r))}}}}function Xh(n,e,t,i,r,s,a,o){let c;if(e.side===en?c=i.intersectTriangle(a,s,r,!0,o):c=i.intersectTriangle(r,s,a,e.side===hi,o),c===null)return null;qr.copy(o),qr.applyMatrix4(n.matrixWorld);const l=t.ray.origin.distanceTo(qr);return l<t.near||l>t.far?null:{distance:l,point:qr.clone(),object:n}}function Yr(n,e,t,i,r,s,a,o,c,l){n.getVertexPosition(o,Gr),n.getVertexPosition(c,Hr),n.getVertexPosition(l,Wr);const h=Xh(n,e,t,i,Gr,Hr,Wr,Jo);if(h){const f=new B;bn.getBarycoord(Jo,Gr,Hr,Wr,f),r&&(h.uv=bn.getInterpolatedAttribute(r,o,c,l,f,new Ne)),s&&(h.uv1=bn.getInterpolatedAttribute(s,o,c,l,f,new Ne)),a&&(h.normal=bn.getInterpolatedAttribute(a,o,c,l,f,new B),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));const m={a:o,b:c,c:l,normal:new B,materialIndex:0};bn.getNormal(Gr,Hr,Wr,m.normal),h.face=m,h.barycoord=f}return h}class rr extends cn{constructor(e=1,t=1,i=1,r=1,s=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:r,heightSegments:s,depthSegments:a};const o=this;r=Math.floor(r),s=Math.floor(s),a=Math.floor(a);const c=[],l=[],h=[],f=[];let m=0,d=0;_("z","y","x",-1,-1,i,t,e,a,s,0),_("z","y","x",1,-1,i,t,-e,a,s,1),_("x","z","y",1,1,e,i,t,r,a,2),_("x","z","y",1,-1,e,i,-t,r,a,3),_("x","y","z",1,-1,e,t,i,r,s,4),_("x","y","z",-1,-1,e,t,-i,r,s,5),this.setIndex(c),this.setAttribute("position",new wn(l,3)),this.setAttribute("normal",new wn(h,3)),this.setAttribute("uv",new wn(f,2));function _(M,u,p,R,T,y,S,v,A,g,E){const x=y/A,C=S/g,D=y/2,L=S/2,k=v/2,H=A+1,F=g+1;let Q=0,O=0;const ee=new B;for(let re=0;re<F;re++){const be=re*C-L;for(let ze=0;ze<H;ze++){const Je=ze*x-D;ee[M]=Je*R,ee[u]=be*T,ee[p]=k,l.push(ee.x,ee.y,ee.z),ee[M]=0,ee[u]=0,ee[p]=v>0?1:-1,h.push(ee.x,ee.y,ee.z),f.push(ze/A),f.push(1-re/g),Q+=1}}for(let re=0;re<g;re++)for(let be=0;be<A;be++){const ze=m+be+H*re,Je=m+be+H*(re+1),st=m+(be+1)+H*(re+1),lt=m+(be+1)+H*re;c.push(ze,Je,lt),c.push(Je,st,lt),O+=6}o.addGroup(d,O,E),d+=O,m+=Q}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new rr(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}function Zi(n){const e={};for(const t in n){e[t]={};for(const i in n[t]){const r=n[t][i];r&&(r.isColor||r.isMatrix3||r.isMatrix4||r.isVector2||r.isVector3||r.isVector4||r.isTexture||r.isQuaternion)?r.isRenderTargetTexture?(qe("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=r.clone():Array.isArray(r)?e[t][i]=r.slice():e[t][i]=r}}return e}function Xt(n){const e={};for(let t=0;t<n.length;t++){const i=Zi(n[t]);for(const r in i)e[r]=i[r]}return e}function qh(n){const e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function uc(n){const e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:ot.workingColorSpace}const Yh={clone:Zi,merge:Xt};var jh=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,$h=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Pn extends ir{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=jh,this.fragmentShader=$h,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Zi(e.uniforms),this.uniformsGroups=qh(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const r in this.uniforms){const a=this.uniforms[r].value;a&&a.isTexture?t.uniforms[r]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[r]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[r]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[r]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[r]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[r]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[r]={type:"m4",value:a.toArray()}:t.uniforms[r]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const i={};for(const r in this.extensions)this.extensions[r]===!0&&(i[r]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}}class dc extends Bt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Mt,this.projectionMatrix=new Mt,this.projectionMatrixInverse=new Mt,this.coordinateSystem=An,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const ei=new B,Zo=new Ne,Qo=new Ne;class dn extends dc{constructor(e=50,t=1,i=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=Qa*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(Rs*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Qa*2*Math.atan(Math.tan(Rs*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){ei.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(ei.x,ei.y).multiplyScalar(-e/ei.z),ei.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(ei.x,ei.y).multiplyScalar(-e/ei.z)}getViewSize(e,t){return this.getViewBounds(e,Zo,Qo),t.subVectors(Qo,Zo)}setViewOffset(e,t,i,r,s,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=r,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(Rs*.5*this.fov)/this.zoom,i=2*t,r=this.aspect*i,s=-.5*r;const a=this.view;if(this.view!==null&&this.view.enabled){const c=a.fullWidth,l=a.fullHeight;s+=a.offsetX*r/c,t-=a.offsetY*i/l,r*=a.width/c,i*=a.height/l}const o=this.filmOffset;o!==0&&(s+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+r,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}const Hi=-90,Wi=1;class Kh extends Bt{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const r=new dn(Hi,Wi,e,t);r.layers=this.layers,this.add(r);const s=new dn(Hi,Wi,e,t);s.layers=this.layers,this.add(s);const a=new dn(Hi,Wi,e,t);a.layers=this.layers,this.add(a);const o=new dn(Hi,Wi,e,t);o.layers=this.layers,this.add(o);const c=new dn(Hi,Wi,e,t);c.layers=this.layers,this.add(c);const l=new dn(Hi,Wi,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[i,r,s,a,o,c]=t;for(const l of t)this.remove(l);if(e===An)i.up.set(0,1,0),i.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===gs)i.up.set(0,-1,0),i.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[s,a,o,c,l,h]=this.children,f=e.getRenderTarget(),m=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),_=e.xr.enabled;e.xr.enabled=!1;const M=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,e.setRenderTarget(i,0,r),e.render(t,s),e.setRenderTarget(i,1,r),e.render(t,a),e.setRenderTarget(i,2,r),e.render(t,o),e.setRenderTarget(i,3,r),e.render(t,c),e.setRenderTarget(i,4,r),e.render(t,l),i.texture.generateMipmaps=M,e.setRenderTarget(i,5,r),e.render(t,h),e.setRenderTarget(f,m,d),e.xr.enabled=_,i.texture.needsPMREMUpdate=!0}}class pc extends Gt{constructor(e=[],t=$i,i,r,s,a,o,c,l,h){super(e,t,i,r,s,a,o,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class Jh extends Ci{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const i={width:e,height:e,depth:1},r=[i,i,i,i,i,i];this.texture=new pc(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new rr(5,5,5),s=new Pn({name:"CubemapFromEquirect",uniforms:Zi(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:en,blending:Wn});s.uniforms.tEquirect.value=t;const a=new bt(r,s),o=t.minFilter;return t.minFilter===wi&&(t.minFilter=mn),new Kh(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,i=!0,r=!0){const s=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,i,r);e.setRenderTarget(s)}}class Qt extends Bt{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Zh={type:"move"};class Ks{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Qt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Qt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new B,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new B),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Qt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new B,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new B),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let r=null,s=null,a=null;const o=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){a=!0;for(const M of e.hand.values()){const u=t.getJointPose(M,i),p=this._getHandJoint(l,M);u!==null&&(p.matrix.fromArray(u.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=u.radius),p.visible=u!==null}const h=l.joints["index-finger-tip"],f=l.joints["thumb-tip"],m=h.position.distanceTo(f.position),d=.02,_=.005;l.inputState.pinching&&m>d+_?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&m<=d-_&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(s=t.getPose(e.gripSpace,i),s!==null&&(c.matrix.fromArray(s.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,s.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(s.linearVelocity)):c.hasLinearVelocity=!1,s.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(s.angularVelocity)):c.hasAngularVelocity=!1));o!==null&&(r=t.getPose(e.targetRaySpace,i),r===null&&s!==null&&(r=s),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Zh)))}return o!==null&&(o.visible=r!==null),c!==null&&(c.visible=s!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const i=new Qt;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}}class bo{constructor(e,t=1,i=1e3){this.isFog=!0,this.name="",this.color=new Ge(e),this.near=t,this.far=i}clone(){return new bo(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class Qh extends Bt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Cn,this.environmentIntensity=1,this.environmentRotation=new Cn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}}class ef extends Gt{constructor(e=null,t=1,i=1,r,s,a,o,c,l=ln,h=ln,f,m){super(null,a,o,c,l,h,r,s,f,m),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}const Js=new B,tf=new B,nf=new $e;class Ti{constructor(e=new B(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,r){return this.normal.set(e,t,i),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){const r=Js.subVectors(i,t).cross(tf.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){const i=e.delta(Js),r=this.normal.dot(i);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const s=-(e.start.dot(this.normal)+this.constant)/r;return s<0||s>1?null:t.copy(e.start).addScaledVector(i,s)}intersectsLine(e){const t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const i=t||nf.getNormalMatrix(e),r=this.coplanarPoint(Js).applyMatrix4(e),s=this.normal.applyMatrix3(i).normalize();return this.constant=-r.dot(s),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}}const vi=new bs,rf=new Ne(.5,.5),jr=new B;class Mo{constructor(e=new Ti,t=new Ti,i=new Ti,r=new Ti,s=new Ti,a=new Ti){this.planes=[e,t,i,r,s,a]}set(e,t,i,r,s,a){const o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(i),o[3].copy(r),o[4].copy(s),o[5].copy(a),this}copy(e){const t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=An,i=!1){const r=this.planes,s=e.elements,a=s[0],o=s[1],c=s[2],l=s[3],h=s[4],f=s[5],m=s[6],d=s[7],_=s[8],M=s[9],u=s[10],p=s[11],R=s[12],T=s[13],y=s[14],S=s[15];if(r[0].setComponents(l-a,d-h,p-_,S-R).normalize(),r[1].setComponents(l+a,d+h,p+_,S+R).normalize(),r[2].setComponents(l+o,d+f,p+M,S+T).normalize(),r[3].setComponents(l-o,d-f,p-M,S-T).normalize(),i)r[4].setComponents(c,m,u,y).normalize(),r[5].setComponents(l-c,d-m,p-u,S-y).normalize();else if(r[4].setComponents(l-c,d-m,p-u,S-y).normalize(),t===An)r[5].setComponents(l+c,d+m,p+u,S+y).normalize();else if(t===gs)r[5].setComponents(c,m,u,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),vi.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),vi.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(vi)}intersectsSprite(e){vi.center.set(0,0,0);const t=rf.distanceTo(e.center);return vi.radius=.7071067811865476+t,vi.applyMatrix4(e.matrixWorld),this.intersectsSphere(vi)}intersectsSphere(e){const t=this.planes,i=e.center,r=-e.radius;for(let s=0;s<6;s++)if(t[s].distanceToPoint(i)<r)return!1;return!0}intersectsBox(e){const t=this.planes;for(let i=0;i<6;i++){const r=t[i];if(jr.x=r.normal.x>0?e.max.x:e.min.x,jr.y=r.normal.y>0?e.max.y:e.min.y,jr.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(jr)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class So extends ir{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Ge(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}const el=new Mt,eo=new vo,$r=new bs,Kr=new B;class mc extends Bt{constructor(e=new cn,t=new So){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){const i=this.geometry,r=this.matrixWorld,s=e.params.Points.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),$r.copy(i.boundingSphere),$r.applyMatrix4(r),$r.radius+=s,e.ray.intersectsSphere($r)===!1)return;el.copy(r).invert(),eo.copy(e.ray).applyMatrix4(el);const o=s/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=i.index,f=i.attributes.position;if(l!==null){const m=Math.max(0,a.start),d=Math.min(l.count,a.start+a.count);for(let _=m,M=d;_<M;_++){const u=l.getX(_);Kr.fromBufferAttribute(f,u),tl(Kr,u,c,r,e,t,this)}}else{const m=Math.max(0,a.start),d=Math.min(f.count,a.start+a.count);for(let _=m,M=d;_<M;_++)Kr.fromBufferAttribute(f,_),tl(Kr,_,c,r,e,t,this)}}updateMorphTargets(){const t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){const r=t[i[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=r.length;s<a;s++){const o=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}}function tl(n,e,t,i,r,s,a){const o=eo.distanceSqToPoint(n);if(o<t){const c=new B;eo.closestPointToPoint(n,c),c.applyMatrix4(i);const l=r.ray.origin.distanceTo(c);if(l<r.near||l>r.far)return;s.push({distance:l,distanceToRay:Math.sqrt(o),point:c,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}class Tn extends Gt{constructor(e,t,i,r,s,a,o,c,l){super(e,t,i,r,s,a,o,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}}class gc extends Gt{constructor(e,t,i=Ri,r,s,a,o=ln,c=ln,l,h=wr,f=1){if(h!==wr&&h!==Rr)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const m={width:e,height:t,depth:f};super(m,r,s,a,o,c,h,i,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new _o(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}}class _c extends Gt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}}class Yn{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){qe("Curve: .getPoint() not implemented.")}getPointAt(e,t){const i=this.getUtoTmapping(e);return this.getPoint(i,t)}getPoints(e=5){const t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return t}getSpacedPoints(e=5){const t=[];for(let i=0;i<=e;i++)t.push(this.getPointAt(i/e));return t}getLength(){const e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const t=[];let i,r=this.getPoint(0),s=0;t.push(0);for(let a=1;a<=e;a++)i=this.getPoint(a/e),s+=i.distanceTo(r),t.push(s),r=i;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){const i=this.getLengths();let r=0;const s=i.length;let a;t?a=t:a=e*i[s-1];let o=0,c=s-1,l;for(;o<=c;)if(r=Math.floor(o+(c-o)/2),l=i[r]-a,l<0)o=r+1;else if(l>0)c=r-1;else{c=r;break}if(r=c,i[r]===a)return r/(s-1);const h=i[r],m=i[r+1]-h,d=(a-h)/m;return(r+d)/(s-1)}getTangent(e,t){let r=e-1e-4,s=e+1e-4;r<0&&(r=0),s>1&&(s=1);const a=this.getPoint(r),o=this.getPoint(s),c=t||(a.isVector2?new Ne:new B);return c.copy(o).sub(a).normalize(),c}getTangentAt(e,t){const i=this.getUtoTmapping(e);return this.getTangent(i,t)}computeFrenetFrames(e,t=!1){const i=new B,r=[],s=[],a=[],o=new B,c=new Mt;for(let d=0;d<=e;d++){const _=d/e;r[d]=this.getTangentAt(_,new B)}s[0]=new B,a[0]=new B;let l=Number.MAX_VALUE;const h=Math.abs(r[0].x),f=Math.abs(r[0].y),m=Math.abs(r[0].z);h<=l&&(l=h,i.set(1,0,0)),f<=l&&(l=f,i.set(0,1,0)),m<=l&&i.set(0,0,1),o.crossVectors(r[0],i).normalize(),s[0].crossVectors(r[0],o),a[0].crossVectors(r[0],s[0]);for(let d=1;d<=e;d++){if(s[d]=s[d-1].clone(),a[d]=a[d-1].clone(),o.crossVectors(r[d-1],r[d]),o.length()>Number.EPSILON){o.normalize();const _=Math.acos(Ze(r[d-1].dot(r[d]),-1,1));s[d].applyMatrix4(c.makeRotationAxis(o,_))}a[d].crossVectors(r[d],s[d])}if(t===!0){let d=Math.acos(Ze(s[0].dot(s[e]),-1,1));d/=e,r[0].dot(o.crossVectors(s[0],s[e]))>0&&(d=-d);for(let _=1;_<=e;_++)s[_].applyMatrix4(c.makeRotationAxis(r[_],d*_)),a[_].crossVectors(r[_],s[_])}return{tangents:r,normals:s,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){const e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}}class vc extends Yn{constructor(e=0,t=0,i=1,r=1,s=0,a=Math.PI*2,o=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=i,this.yRadius=r,this.aStartAngle=s,this.aEndAngle=a,this.aClockwise=o,this.aRotation=c}getPoint(e,t=new Ne){const i=t,r=Math.PI*2;let s=this.aEndAngle-this.aStartAngle;const a=Math.abs(s)<Number.EPSILON;for(;s<0;)s+=r;for(;s>r;)s-=r;s<Number.EPSILON&&(a?s=0:s=r),this.aClockwise===!0&&!a&&(s===r?s=-r:s=s-r);const o=this.aStartAngle+e*s;let c=this.aX+this.xRadius*Math.cos(o),l=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){const h=Math.cos(this.aRotation),f=Math.sin(this.aRotation),m=c-this.aX,d=l-this.aY;c=m*h-d*f+this.aX,l=m*f+d*h+this.aY}return i.set(c,l)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){const e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}}class sf extends vc{constructor(e,t,i,r,s,a){super(e,t,i,i,r,s,a),this.isArcCurve=!0,this.type="ArcCurve"}}function yo(){let n=0,e=0,t=0,i=0;function r(s,a,o,c){n=s,e=o,t=-3*s+3*a-2*o-c,i=2*s-2*a+o+c}return{initCatmullRom:function(s,a,o,c,l){r(a,o,l*(o-s),l*(c-a))},initNonuniformCatmullRom:function(s,a,o,c,l,h,f){let m=(a-s)/l-(o-s)/(l+h)+(o-a)/h,d=(o-a)/h-(c-a)/(h+f)+(c-o)/f;m*=h,d*=h,r(a,o,m,d)},calc:function(s){const a=s*s,o=a*s;return n+e*s+t*a+i*o}}}const Jr=new B,Zs=new yo,Qs=new yo,ea=new yo;class xc extends Yn{constructor(e=[],t=!1,i="centripetal",r=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=i,this.tension=r}getPoint(e,t=new B){const i=t,r=this.points,s=r.length,a=(s-(this.closed?0:1))*e;let o=Math.floor(a),c=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/s)+1)*s:c===0&&o===s-1&&(o=s-2,c=1);let l,h;this.closed||o>0?l=r[(o-1)%s]:(Jr.subVectors(r[0],r[1]).add(r[0]),l=Jr);const f=r[o%s],m=r[(o+1)%s];if(this.closed||o+2<s?h=r[(o+2)%s]:(Jr.subVectors(r[s-1],r[s-2]).add(r[s-1]),h=Jr),this.curveType==="centripetal"||this.curveType==="chordal"){const d=this.curveType==="chordal"?.5:.25;let _=Math.pow(l.distanceToSquared(f),d),M=Math.pow(f.distanceToSquared(m),d),u=Math.pow(m.distanceToSquared(h),d);M<1e-4&&(M=1),_<1e-4&&(_=M),u<1e-4&&(u=M),Zs.initNonuniformCatmullRom(l.x,f.x,m.x,h.x,_,M,u),Qs.initNonuniformCatmullRom(l.y,f.y,m.y,h.y,_,M,u),ea.initNonuniformCatmullRom(l.z,f.z,m.z,h.z,_,M,u)}else this.curveType==="catmullrom"&&(Zs.initCatmullRom(l.x,f.x,m.x,h.x,this.tension),Qs.initCatmullRom(l.y,f.y,m.y,h.y,this.tension),ea.initCatmullRom(l.z,f.z,m.z,h.z,this.tension));return i.set(Zs.calc(c),Qs.calc(c),ea.calc(c)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){const r=e.points[t];this.points.push(r.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){const r=this.points[t];e.points.push(r.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){const r=e.points[t];this.points.push(new B().fromArray(r))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}}function nl(n,e,t,i,r){const s=(i-e)*.5,a=(r-t)*.5,o=n*n,c=n*o;return(2*t-2*i+s+a)*c+(-3*t+3*i-2*s-a)*o+s*n+t}function af(n,e){const t=1-n;return t*t*e}function of(n,e){return 2*(1-n)*n*e}function lf(n,e){return n*n*e}function br(n,e,t,i){return af(n,e)+of(n,t)+lf(n,i)}function cf(n,e){const t=1-n;return t*t*t*e}function hf(n,e){const t=1-n;return 3*t*t*n*e}function ff(n,e){return 3*(1-n)*n*n*e}function uf(n,e){return n*n*n*e}function Mr(n,e,t,i,r){return cf(n,e)+hf(n,t)+ff(n,i)+uf(n,r)}class df extends Yn{constructor(e=new Ne,t=new Ne,i=new Ne,r=new Ne){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=i,this.v3=r}getPoint(e,t=new Ne){const i=t,r=this.v0,s=this.v1,a=this.v2,o=this.v3;return i.set(Mr(e,r.x,s.x,a.x,o.x),Mr(e,r.y,s.y,a.y,o.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class pf extends Yn{constructor(e=new B,t=new B,i=new B,r=new B){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=i,this.v3=r}getPoint(e,t=new B){const i=t,r=this.v0,s=this.v1,a=this.v2,o=this.v3;return i.set(Mr(e,r.x,s.x,a.x,o.x),Mr(e,r.y,s.y,a.y,o.y),Mr(e,r.z,s.z,a.z,o.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class mf extends Yn{constructor(e=new Ne,t=new Ne){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new Ne){const i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new Ne){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class gf extends Yn{constructor(e=new B,t=new B){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new B){const i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new B){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class _f extends Yn{constructor(e=new Ne,t=new Ne,i=new Ne){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new Ne){const i=t,r=this.v0,s=this.v1,a=this.v2;return i.set(br(e,r.x,s.x,a.x),br(e,r.y,s.y,a.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class bc extends Yn{constructor(e=new B,t=new B,i=new B){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new B){const i=t,r=this.v0,s=this.v1,a=this.v2;return i.set(br(e,r.x,s.x,a.x),br(e,r.y,s.y,a.y),br(e,r.z,s.z,a.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class vf extends Yn{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new Ne){const i=t,r=this.points,s=(r.length-1)*e,a=Math.floor(s),o=s-a,c=r[a===0?a:a-1],l=r[a],h=r[a>r.length-2?r.length-1:a+1],f=r[a>r.length-3?r.length-1:a+2];return i.set(nl(o,c.x,l.x,h.x,f.x),nl(o,c.y,l.y,h.y,f.y)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){const r=e.points[t];this.points.push(r.clone())}return this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){const r=this.points[t];e.points.push(r.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){const r=e.points[t];this.points.push(new Ne().fromArray(r))}return this}}var xf=Object.freeze({__proto__:null,ArcCurve:sf,CatmullRomCurve3:xc,CubicBezierCurve:df,CubicBezierCurve3:pf,EllipseCurve:vc,LineCurve:mf,LineCurve3:gf,QuadraticBezierCurve:_f,QuadraticBezierCurve3:bc,SplineCurve:vf});class Vt extends cn{constructor(e=1,t=1,i=1,r=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:r};const s=e/2,a=t/2,o=Math.floor(i),c=Math.floor(r),l=o+1,h=c+1,f=e/o,m=t/c,d=[],_=[],M=[],u=[];for(let p=0;p<h;p++){const R=p*m-a;for(let T=0;T<l;T++){const y=T*f-s;_.push(y,-R,0),M.push(0,0,1),u.push(T/o),u.push(1-p/c)}}for(let p=0;p<c;p++)for(let R=0;R<o;R++){const T=R+l*p,y=R+l*(p+1),S=R+1+l*(p+1),v=R+1+l*p;d.push(T,y,v),d.push(y,S,v)}this.setIndex(d),this.setAttribute("position",new wn(_,3)),this.setAttribute("normal",new wn(M,3)),this.setAttribute("uv",new wn(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Vt(e.width,e.height,e.widthSegments,e.heightSegments)}}class To extends cn{constructor(e=new bc(new B(-1,-1,0),new B(-1,1,0),new B(1,1,0)),t=64,i=1,r=8,s=!1){super(),this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:i,radialSegments:r,closed:s};const a=e.computeFrenetFrames(t,s);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;const o=new B,c=new B,l=new Ne;let h=new B;const f=[],m=[],d=[],_=[];M(),this.setIndex(_),this.setAttribute("position",new wn(f,3)),this.setAttribute("normal",new wn(m,3)),this.setAttribute("uv",new wn(d,2));function M(){for(let T=0;T<t;T++)u(T);u(s===!1?t:0),R(),p()}function u(T){h=e.getPointAt(T/t,h);const y=a.normals[T],S=a.binormals[T];for(let v=0;v<=r;v++){const A=v/r*Math.PI*2,g=Math.sin(A),E=-Math.cos(A);c.x=E*y.x+g*S.x,c.y=E*y.y+g*S.y,c.z=E*y.z+g*S.z,c.normalize(),m.push(c.x,c.y,c.z),o.x=h.x+i*c.x,o.y=h.y+i*c.y,o.z=h.z+i*c.z,f.push(o.x,o.y,o.z)}}function p(){for(let T=1;T<=t;T++)for(let y=1;y<=r;y++){const S=(r+1)*(T-1)+(y-1),v=(r+1)*T+(y-1),A=(r+1)*T+y,g=(r+1)*(T-1)+y;_.push(S,v,g),_.push(v,A,g)}}function R(){for(let T=0;T<=t;T++)for(let y=0;y<=r;y++)l.x=T/t,l.y=y/r,d.push(l.x,l.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){const e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new To(new xf[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}}class ni extends ir{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Ge(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ge(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=sc,this.normalScale=new Ne(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Cn,this.combine=lo,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class Mc extends ir{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=_h,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class bf extends ir{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}class Sc extends Bt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ge(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}}const ta=new Mt,il=new B,rl=new B;class Mf{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Ne(512,512),this.mapType=Rn,this.map=null,this.mapPass=null,this.matrix=new Mt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Mo,this._frameExtents=new Ne(1,1),this._viewportCount=1,this._viewports=[new Rt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera,i=this.matrix;il.setFromMatrixPosition(e.matrixWorld),t.position.copy(il),rl.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(rl),t.updateMatrixWorld(),ta.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(ta,t.coordinateSystem,t.reversedDepth),t.reversedDepth?i.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(ta)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}class yc extends dc{constructor(e=-1,t=1,i=1,r=-1,s=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=r,this.near=s,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,r,s,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=r,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,r=(this.top+this.bottom)/2;let s=i-e,a=i+e,o=r+t,c=r-t;if(this.view!==null&&this.view.enabled){const l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=l*this.view.offsetX,a=s+l*this.view.width,o-=h*this.view.offsetY,c=o-h*this.view.height}this.projectionMatrix.makeOrthographic(s,a,o,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}class Sf extends Mf{constructor(){super(new yc(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class yf extends Sc{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Bt.DEFAULT_UP),this.updateMatrix(),this.target=new Bt,this.shadow=new Sf}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}}class Tf extends Sc{constructor(e,t){super(e,t),this.isAmbientLight=!0,this.type="AmbientLight"}}class Ef extends dn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}}const sl=new Mt;class al{constructor(e,t,i=0,r=1/0){this.ray=new vo(e,t),this.near=i,this.far=r,this.camera=null,this.layers=new xo,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):wt("Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return sl.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(sl),this}intersectObject(e,t=!0,i=[]){return to(e,this,i,t),i.sort(ol),i}intersectObjects(e,t=!0,i=[]){for(let r=0,s=e.length;r<s;r++)to(e[r],this,i,t);return i.sort(ol),i}}function ol(n,e){return n.distance-e.distance}function to(n,e,t,i){let r=!0;if(n.layers.test(e.layers)&&n.raycast(e,t)===!1&&(r=!1),r===!0&&i===!0){const s=n.children;for(let a=0,o=s.length;a<o;a++)to(s[a],e,t,!0)}}function ll(n,e,t,i){const r=Af(i);switch(t){case tc:return n*e;case ic:return n*e/r.components*r.byteLength;case uo:return n*e/r.components*r.byteLength;case po:return n*e*2/r.components*r.byteLength;case mo:return n*e*2/r.components*r.byteLength;case nc:return n*e*3/r.components*r.byteLength;case Mn:return n*e*4/r.components*r.byteLength;case go:return n*e*4/r.components*r.byteLength;case os:case ls:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case cs:case hs:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Aa:case Ra:return Math.max(n,16)*Math.max(e,8)/4;case Ea:case wa:return Math.max(n,8)*Math.max(e,8)/2;case Ca:case Pa:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case La:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Da:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Ia:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case Ua:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case Na:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case Fa:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case Oa:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case Ba:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case ka:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case za:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case Va:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case Ga:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case Ha:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case Wa:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case Xa:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case qa:case Ya:case ja:return Math.ceil(n/4)*Math.ceil(e/4)*16;case $a:case Ka:return Math.ceil(n/4)*Math.ceil(e/4)*8;case Ja:case Za:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Af(n){switch(n){case Rn:case Jl:return{byteLength:1,components:1};case Er:case Zl:case er:return{byteLength:2,components:1};case ho:case fo:return{byteLength:2,components:4};case Ri:case co:case Hn:return{byteLength:4,components:1};case Ql:case ec:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:oo}}));typeof window<"u"&&(window.__THREE__?qe("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=oo);/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function Tc(){let n=null,e=!1,t=null,i=null;function r(s,a){t(s,a),i=n.requestAnimationFrame(r)}return{start:function(){e!==!0&&t!==null&&(i=n.requestAnimationFrame(r),e=!0)},stop:function(){n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(s){t=s},setContext:function(s){n=s}}}function wf(n){const e=new WeakMap;function t(o,c){const l=o.array,h=o.usage,f=l.byteLength,m=n.createBuffer();n.bindBuffer(c,m),n.bufferData(c,l,h),o.onUploadCallback();let d;if(l instanceof Float32Array)d=n.FLOAT;else if(typeof Float16Array<"u"&&l instanceof Float16Array)d=n.HALF_FLOAT;else if(l instanceof Uint16Array)o.isFloat16BufferAttribute?d=n.HALF_FLOAT:d=n.UNSIGNED_SHORT;else if(l instanceof Int16Array)d=n.SHORT;else if(l instanceof Uint32Array)d=n.UNSIGNED_INT;else if(l instanceof Int32Array)d=n.INT;else if(l instanceof Int8Array)d=n.BYTE;else if(l instanceof Uint8Array)d=n.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)d=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:m,type:d,bytesPerElement:l.BYTES_PER_ELEMENT,version:o.version,size:f}}function i(o,c,l){const h=c.array,f=c.updateRanges;if(n.bindBuffer(l,o),f.length===0)n.bufferSubData(l,0,h);else{f.sort((d,_)=>d.start-_.start);let m=0;for(let d=1;d<f.length;d++){const _=f[m],M=f[d];M.start<=_.start+_.count+1?_.count=Math.max(_.count,M.start+M.count-_.start):(++m,f[m]=M)}f.length=m+1;for(let d=0,_=f.length;d<_;d++){const M=f[d];n.bufferSubData(l,M.start*h.BYTES_PER_ELEMENT,h,M.start,M.count)}c.clearUpdateRanges()}c.onUploadCallback()}function r(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function s(o){o.isInterleavedBufferAttribute&&(o=o.data);const c=e.get(o);c&&(n.deleteBuffer(c.buffer),e.delete(o))}function a(o,c){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const h=e.get(o);(!h||h.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const l=e.get(o);if(l===void 0)e.set(o,t(o,c));else if(l.version<o.version){if(l.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(l.buffer,o,c),l.version=o.version}}return{get:r,remove:s,update:a}}var Rf=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Cf=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Pf=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Lf=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Df=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,If=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Uf=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Nf=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Ff=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Of=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Bf=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,kf=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,zf=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Vf=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Gf=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Hf=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Wf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Xf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,qf=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Yf=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,jf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,$f=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Kf=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,Jf=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Zf=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Qf=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,e0=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,t0=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,n0=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,i0=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,r0="gl_FragColor = linearToOutputTexel( gl_FragColor );",s0=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,a0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,o0=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,l0=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,c0=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,h0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,f0=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,u0=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,d0=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,p0=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,m0=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,g0=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,_0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,v0=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,x0=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,b0=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,M0=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,S0=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,y0=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,T0=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,E0=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,A0=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 uv = vec2( roughness, dotNV );
	return texture2D( dfgLUT, uv ).rg;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
vec3 BRDF_GGX_Multiscatter( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 singleScatter = BRDF_GGX( lightDir, viewDir, normal, material );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 dfgV = DFGApprox( vec3(0.0, 0.0, 1.0), vec3(sqrt(1.0 - dotNV * dotNV), 0.0, dotNV), material.roughness );
	vec2 dfgL = DFGApprox( vec3(0.0, 0.0, 1.0), vec3(sqrt(1.0 - dotNL * dotNL), 0.0, dotNL), material.roughness );
	vec3 FssEss_V = material.specularColor * dfgV.x + material.specularF90 * dfgV.y;
	vec3 FssEss_L = material.specularColor * dfgL.x + material.specularF90 * dfgL.y;
	float Ess_V = dfgV.x + dfgV.y;
	float Ess_L = dfgL.x + dfgL.y;
	float Ems_V = 1.0 - Ess_V;
	float Ems_L = 1.0 - Ess_L;
	vec3 Favg = material.specularColor + ( 1.0 - material.specularColor ) * 0.047619;
	vec3 Fms = FssEss_V * FssEss_L * Favg / ( 1.0 - Ems_V * Ems_L * Favg * Favg + EPSILON );
	float compensationFactor = Ems_V * Ems_L;
	vec3 multiScatter = Fms * compensationFactor;
	return singleScatter + multiScatter;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX_Multiscatter( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,w0=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,R0=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,C0=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,P0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,L0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,D0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,I0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,U0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,N0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,F0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,O0=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,B0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,k0=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,z0=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,V0=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,G0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,H0=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,W0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,X0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,q0=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Y0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,j0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,$0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,K0=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,J0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Z0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Q0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,eu=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,tu=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,nu=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,iu=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,ru=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,su=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,au=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,ou=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,lu=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,cu=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,hu=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,fu=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,uu=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,du=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,pu=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,mu=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,gu=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,_u=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,vu=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,xu=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,bu=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Mu=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Su=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,yu=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Tu=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Eu=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Au=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const wu=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Ru=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Cu=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Pu=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Lu=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Du=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Iu=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Uu=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Nu=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Fu=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Ou=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Bu=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ku=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,zu=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Vu=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Gu=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Hu=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Wu=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Xu=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,qu=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Yu=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,ju=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,$u=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Ku=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ju=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Zu=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Qu=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,ed=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,td=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,nd=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,id=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,rd=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,sd=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,ad=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Ke={alphahash_fragment:Rf,alphahash_pars_fragment:Cf,alphamap_fragment:Pf,alphamap_pars_fragment:Lf,alphatest_fragment:Df,alphatest_pars_fragment:If,aomap_fragment:Uf,aomap_pars_fragment:Nf,batching_pars_vertex:Ff,batching_vertex:Of,begin_vertex:Bf,beginnormal_vertex:kf,bsdfs:zf,iridescence_fragment:Vf,bumpmap_pars_fragment:Gf,clipping_planes_fragment:Hf,clipping_planes_pars_fragment:Wf,clipping_planes_pars_vertex:Xf,clipping_planes_vertex:qf,color_fragment:Yf,color_pars_fragment:jf,color_pars_vertex:$f,color_vertex:Kf,common:Jf,cube_uv_reflection_fragment:Zf,defaultnormal_vertex:Qf,displacementmap_pars_vertex:e0,displacementmap_vertex:t0,emissivemap_fragment:n0,emissivemap_pars_fragment:i0,colorspace_fragment:r0,colorspace_pars_fragment:s0,envmap_fragment:a0,envmap_common_pars_fragment:o0,envmap_pars_fragment:l0,envmap_pars_vertex:c0,envmap_physical_pars_fragment:b0,envmap_vertex:h0,fog_vertex:f0,fog_pars_vertex:u0,fog_fragment:d0,fog_pars_fragment:p0,gradientmap_pars_fragment:m0,lightmap_pars_fragment:g0,lights_lambert_fragment:_0,lights_lambert_pars_fragment:v0,lights_pars_begin:x0,lights_toon_fragment:M0,lights_toon_pars_fragment:S0,lights_phong_fragment:y0,lights_phong_pars_fragment:T0,lights_physical_fragment:E0,lights_physical_pars_fragment:A0,lights_fragment_begin:w0,lights_fragment_maps:R0,lights_fragment_end:C0,logdepthbuf_fragment:P0,logdepthbuf_pars_fragment:L0,logdepthbuf_pars_vertex:D0,logdepthbuf_vertex:I0,map_fragment:U0,map_pars_fragment:N0,map_particle_fragment:F0,map_particle_pars_fragment:O0,metalnessmap_fragment:B0,metalnessmap_pars_fragment:k0,morphinstance_vertex:z0,morphcolor_vertex:V0,morphnormal_vertex:G0,morphtarget_pars_vertex:H0,morphtarget_vertex:W0,normal_fragment_begin:X0,normal_fragment_maps:q0,normal_pars_fragment:Y0,normal_pars_vertex:j0,normal_vertex:$0,normalmap_pars_fragment:K0,clearcoat_normal_fragment_begin:J0,clearcoat_normal_fragment_maps:Z0,clearcoat_pars_fragment:Q0,iridescence_pars_fragment:eu,opaque_fragment:tu,packing:nu,premultiplied_alpha_fragment:iu,project_vertex:ru,dithering_fragment:su,dithering_pars_fragment:au,roughnessmap_fragment:ou,roughnessmap_pars_fragment:lu,shadowmap_pars_fragment:cu,shadowmap_pars_vertex:hu,shadowmap_vertex:fu,shadowmask_pars_fragment:uu,skinbase_vertex:du,skinning_pars_vertex:pu,skinning_vertex:mu,skinnormal_vertex:gu,specularmap_fragment:_u,specularmap_pars_fragment:vu,tonemapping_fragment:xu,tonemapping_pars_fragment:bu,transmission_fragment:Mu,transmission_pars_fragment:Su,uv_pars_fragment:yu,uv_pars_vertex:Tu,uv_vertex:Eu,worldpos_vertex:Au,background_vert:wu,background_frag:Ru,backgroundCube_vert:Cu,backgroundCube_frag:Pu,cube_vert:Lu,cube_frag:Du,depth_vert:Iu,depth_frag:Uu,distanceRGBA_vert:Nu,distanceRGBA_frag:Fu,equirect_vert:Ou,equirect_frag:Bu,linedashed_vert:ku,linedashed_frag:zu,meshbasic_vert:Vu,meshbasic_frag:Gu,meshlambert_vert:Hu,meshlambert_frag:Wu,meshmatcap_vert:Xu,meshmatcap_frag:qu,meshnormal_vert:Yu,meshnormal_frag:ju,meshphong_vert:$u,meshphong_frag:Ku,meshphysical_vert:Ju,meshphysical_frag:Zu,meshtoon_vert:Qu,meshtoon_frag:ed,points_vert:td,points_frag:nd,shadow_vert:id,shadow_frag:rd,sprite_vert:sd,sprite_frag:ad},ge={common:{diffuse:{value:new Ge(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new $e},alphaMap:{value:null},alphaMapTransform:{value:new $e},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new $e}},envmap:{envMap:{value:null},envMapRotation:{value:new $e},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new $e}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new $e}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new $e},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new $e},normalScale:{value:new Ne(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new $e},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new $e}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new $e}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new $e}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ge(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ge(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new $e},alphaTest:{value:0},uvTransform:{value:new $e}},sprite:{diffuse:{value:new Ge(16777215)},opacity:{value:1},center:{value:new Ne(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new $e},alphaMap:{value:null},alphaMapTransform:{value:new $e},alphaTest:{value:0}}},En={basic:{uniforms:Xt([ge.common,ge.specularmap,ge.envmap,ge.aomap,ge.lightmap,ge.fog]),vertexShader:Ke.meshbasic_vert,fragmentShader:Ke.meshbasic_frag},lambert:{uniforms:Xt([ge.common,ge.specularmap,ge.envmap,ge.aomap,ge.lightmap,ge.emissivemap,ge.bumpmap,ge.normalmap,ge.displacementmap,ge.fog,ge.lights,{emissive:{value:new Ge(0)}}]),vertexShader:Ke.meshlambert_vert,fragmentShader:Ke.meshlambert_frag},phong:{uniforms:Xt([ge.common,ge.specularmap,ge.envmap,ge.aomap,ge.lightmap,ge.emissivemap,ge.bumpmap,ge.normalmap,ge.displacementmap,ge.fog,ge.lights,{emissive:{value:new Ge(0)},specular:{value:new Ge(1118481)},shininess:{value:30}}]),vertexShader:Ke.meshphong_vert,fragmentShader:Ke.meshphong_frag},standard:{uniforms:Xt([ge.common,ge.envmap,ge.aomap,ge.lightmap,ge.emissivemap,ge.bumpmap,ge.normalmap,ge.displacementmap,ge.roughnessmap,ge.metalnessmap,ge.fog,ge.lights,{emissive:{value:new Ge(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ke.meshphysical_vert,fragmentShader:Ke.meshphysical_frag},toon:{uniforms:Xt([ge.common,ge.aomap,ge.lightmap,ge.emissivemap,ge.bumpmap,ge.normalmap,ge.displacementmap,ge.gradientmap,ge.fog,ge.lights,{emissive:{value:new Ge(0)}}]),vertexShader:Ke.meshtoon_vert,fragmentShader:Ke.meshtoon_frag},matcap:{uniforms:Xt([ge.common,ge.bumpmap,ge.normalmap,ge.displacementmap,ge.fog,{matcap:{value:null}}]),vertexShader:Ke.meshmatcap_vert,fragmentShader:Ke.meshmatcap_frag},points:{uniforms:Xt([ge.points,ge.fog]),vertexShader:Ke.points_vert,fragmentShader:Ke.points_frag},dashed:{uniforms:Xt([ge.common,ge.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ke.linedashed_vert,fragmentShader:Ke.linedashed_frag},depth:{uniforms:Xt([ge.common,ge.displacementmap]),vertexShader:Ke.depth_vert,fragmentShader:Ke.depth_frag},normal:{uniforms:Xt([ge.common,ge.bumpmap,ge.normalmap,ge.displacementmap,{opacity:{value:1}}]),vertexShader:Ke.meshnormal_vert,fragmentShader:Ke.meshnormal_frag},sprite:{uniforms:Xt([ge.sprite,ge.fog]),vertexShader:Ke.sprite_vert,fragmentShader:Ke.sprite_frag},background:{uniforms:{uvTransform:{value:new $e},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ke.background_vert,fragmentShader:Ke.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new $e}},vertexShader:Ke.backgroundCube_vert,fragmentShader:Ke.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ke.cube_vert,fragmentShader:Ke.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ke.equirect_vert,fragmentShader:Ke.equirect_frag},distanceRGBA:{uniforms:Xt([ge.common,ge.displacementmap,{referencePosition:{value:new B},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ke.distanceRGBA_vert,fragmentShader:Ke.distanceRGBA_frag},shadow:{uniforms:Xt([ge.lights,ge.fog,{color:{value:new Ge(0)},opacity:{value:1}}]),vertexShader:Ke.shadow_vert,fragmentShader:Ke.shadow_frag}};En.physical={uniforms:Xt([En.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new $e},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new $e},clearcoatNormalScale:{value:new Ne(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new $e},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new $e},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new $e},sheen:{value:0},sheenColor:{value:new Ge(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new $e},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new $e},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new $e},transmissionSamplerSize:{value:new Ne},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new $e},attenuationDistance:{value:0},attenuationColor:{value:new Ge(0)},specularColor:{value:new Ge(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new $e},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new $e},anisotropyVector:{value:new Ne},anisotropyMap:{value:null},anisotropyMapTransform:{value:new $e}}]),vertexShader:Ke.meshphysical_vert,fragmentShader:Ke.meshphysical_frag};const Zr={r:0,b:0,g:0},xi=new Cn,od=new Mt;function ld(n,e,t,i,r,s,a){const o=new Ge(0);let c=s===!0?0:1,l,h,f=null,m=0,d=null;function _(T){let y=T.isScene===!0?T.background:null;return y&&y.isTexture&&(y=(T.backgroundBlurriness>0?t:e).get(y)),y}function M(T){let y=!1;const S=_(T);S===null?p(o,c):S&&S.isColor&&(p(S,1),y=!0);const v=n.xr.getEnvironmentBlendMode();v==="additive"?i.buffers.color.setClear(0,0,0,1,a):v==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,a),(n.autoClear||y)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function u(T,y){const S=_(y);S&&(S.isCubeTexture||S.mapping===xs)?(h===void 0&&(h=new bt(new rr(1,1,1),new Pn({name:"BackgroundCubeMaterial",uniforms:Zi(En.backgroundCube.uniforms),vertexShader:En.backgroundCube.vertexShader,fragmentShader:En.backgroundCube.fragmentShader,side:en,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(v,A,g){this.matrixWorld.copyPosition(g.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(h)),xi.copy(y.backgroundRotation),xi.x*=-1,xi.y*=-1,xi.z*=-1,S.isCubeTexture&&S.isRenderTargetTexture===!1&&(xi.y*=-1,xi.z*=-1),h.material.uniforms.envMap.value=S,h.material.uniforms.flipEnvMap.value=S.isCubeTexture&&S.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=y.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(od.makeRotationFromEuler(xi)),h.material.toneMapped=ot.getTransfer(S.colorSpace)!==gt,(f!==S||m!==S.version||d!==n.toneMapping)&&(h.material.needsUpdate=!0,f=S,m=S.version,d=n.toneMapping),h.layers.enableAll(),T.unshift(h,h.geometry,h.material,0,0,null)):S&&S.isTexture&&(l===void 0&&(l=new bt(new Vt(2,2),new Pn({name:"BackgroundMaterial",uniforms:Zi(En.background.uniforms),vertexShader:En.background.vertexShader,fragmentShader:En.background.fragmentShader,side:hi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(l)),l.material.uniforms.t2D.value=S,l.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,l.material.toneMapped=ot.getTransfer(S.colorSpace)!==gt,S.matrixAutoUpdate===!0&&S.updateMatrix(),l.material.uniforms.uvTransform.value.copy(S.matrix),(f!==S||m!==S.version||d!==n.toneMapping)&&(l.material.needsUpdate=!0,f=S,m=S.version,d=n.toneMapping),l.layers.enableAll(),T.unshift(l,l.geometry,l.material,0,0,null))}function p(T,y){T.getRGB(Zr,uc(n)),i.buffers.color.setClear(Zr.r,Zr.g,Zr.b,y,a)}function R(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return o},setClearColor:function(T,y=1){o.set(T),c=y,p(o,c)},getClearAlpha:function(){return c},setClearAlpha:function(T){c=T,p(o,c)},render:M,addToRenderList:u,dispose:R}}function cd(n,e){const t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},r=m(null);let s=r,a=!1;function o(x,C,D,L,k){let H=!1;const F=f(L,D,C);s!==F&&(s=F,l(s.object)),H=d(x,L,D,k),H&&_(x,L,D,k),k!==null&&e.update(k,n.ELEMENT_ARRAY_BUFFER),(H||a)&&(a=!1,y(x,C,D,L),k!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(k).buffer))}function c(){return n.createVertexArray()}function l(x){return n.bindVertexArray(x)}function h(x){return n.deleteVertexArray(x)}function f(x,C,D){const L=D.wireframe===!0;let k=i[x.id];k===void 0&&(k={},i[x.id]=k);let H=k[C.id];H===void 0&&(H={},k[C.id]=H);let F=H[L];return F===void 0&&(F=m(c()),H[L]=F),F}function m(x){const C=[],D=[],L=[];for(let k=0;k<t;k++)C[k]=0,D[k]=0,L[k]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:C,enabledAttributes:D,attributeDivisors:L,object:x,attributes:{},index:null}}function d(x,C,D,L){const k=s.attributes,H=C.attributes;let F=0;const Q=D.getAttributes();for(const O in Q)if(Q[O].location>=0){const re=k[O];let be=H[O];if(be===void 0&&(O==="instanceMatrix"&&x.instanceMatrix&&(be=x.instanceMatrix),O==="instanceColor"&&x.instanceColor&&(be=x.instanceColor)),re===void 0||re.attribute!==be||be&&re.data!==be.data)return!0;F++}return s.attributesNum!==F||s.index!==L}function _(x,C,D,L){const k={},H=C.attributes;let F=0;const Q=D.getAttributes();for(const O in Q)if(Q[O].location>=0){let re=H[O];re===void 0&&(O==="instanceMatrix"&&x.instanceMatrix&&(re=x.instanceMatrix),O==="instanceColor"&&x.instanceColor&&(re=x.instanceColor));const be={};be.attribute=re,re&&re.data&&(be.data=re.data),k[O]=be,F++}s.attributes=k,s.attributesNum=F,s.index=L}function M(){const x=s.newAttributes;for(let C=0,D=x.length;C<D;C++)x[C]=0}function u(x){p(x,0)}function p(x,C){const D=s.newAttributes,L=s.enabledAttributes,k=s.attributeDivisors;D[x]=1,L[x]===0&&(n.enableVertexAttribArray(x),L[x]=1),k[x]!==C&&(n.vertexAttribDivisor(x,C),k[x]=C)}function R(){const x=s.newAttributes,C=s.enabledAttributes;for(let D=0,L=C.length;D<L;D++)C[D]!==x[D]&&(n.disableVertexAttribArray(D),C[D]=0)}function T(x,C,D,L,k,H,F){F===!0?n.vertexAttribIPointer(x,C,D,k,H):n.vertexAttribPointer(x,C,D,L,k,H)}function y(x,C,D,L){M();const k=L.attributes,H=D.getAttributes(),F=C.defaultAttributeValues;for(const Q in H){const O=H[Q];if(O.location>=0){let ee=k[Q];if(ee===void 0&&(Q==="instanceMatrix"&&x.instanceMatrix&&(ee=x.instanceMatrix),Q==="instanceColor"&&x.instanceColor&&(ee=x.instanceColor)),ee!==void 0){const re=ee.normalized,be=ee.itemSize,ze=e.get(ee);if(ze===void 0)continue;const Je=ze.buffer,st=ze.type,lt=ze.bytesPerElement,ne=st===n.INT||st===n.UNSIGNED_INT||ee.gpuType===co;if(ee.isInterleavedBufferAttribute){const se=ee.data,_e=se.stride,Ie=ee.offset;if(se.isInstancedInterleavedBuffer){for(let Re=0;Re<O.locationSize;Re++)p(O.location+Re,se.meshPerAttribute);x.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=se.meshPerAttribute*se.count)}else for(let Re=0;Re<O.locationSize;Re++)u(O.location+Re);n.bindBuffer(n.ARRAY_BUFFER,Je);for(let Re=0;Re<O.locationSize;Re++)T(O.location+Re,be/O.locationSize,st,re,_e*lt,(Ie+be/O.locationSize*Re)*lt,ne)}else{if(ee.isInstancedBufferAttribute){for(let se=0;se<O.locationSize;se++)p(O.location+se,ee.meshPerAttribute);x.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=ee.meshPerAttribute*ee.count)}else for(let se=0;se<O.locationSize;se++)u(O.location+se);n.bindBuffer(n.ARRAY_BUFFER,Je);for(let se=0;se<O.locationSize;se++)T(O.location+se,be/O.locationSize,st,re,be*lt,be/O.locationSize*se*lt,ne)}}else if(F!==void 0){const re=F[Q];if(re!==void 0)switch(re.length){case 2:n.vertexAttrib2fv(O.location,re);break;case 3:n.vertexAttrib3fv(O.location,re);break;case 4:n.vertexAttrib4fv(O.location,re);break;default:n.vertexAttrib1fv(O.location,re)}}}}R()}function S(){g();for(const x in i){const C=i[x];for(const D in C){const L=C[D];for(const k in L)h(L[k].object),delete L[k];delete C[D]}delete i[x]}}function v(x){if(i[x.id]===void 0)return;const C=i[x.id];for(const D in C){const L=C[D];for(const k in L)h(L[k].object),delete L[k];delete C[D]}delete i[x.id]}function A(x){for(const C in i){const D=i[C];if(D[x.id]===void 0)continue;const L=D[x.id];for(const k in L)h(L[k].object),delete L[k];delete D[x.id]}}function g(){E(),a=!0,s!==r&&(s=r,l(s.object))}function E(){r.geometry=null,r.program=null,r.wireframe=!1}return{setup:o,reset:g,resetDefaultState:E,dispose:S,releaseStatesOfGeometry:v,releaseStatesOfProgram:A,initAttributes:M,enableAttribute:u,disableUnusedAttributes:R}}function hd(n,e,t){let i;function r(l){i=l}function s(l,h){n.drawArrays(i,l,h),t.update(h,i,1)}function a(l,h,f){f!==0&&(n.drawArraysInstanced(i,l,h,f),t.update(h,i,f))}function o(l,h,f){if(f===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,h,0,f);let d=0;for(let _=0;_<f;_++)d+=h[_];t.update(d,i,1)}function c(l,h,f,m){if(f===0)return;const d=e.get("WEBGL_multi_draw");if(d===null)for(let _=0;_<l.length;_++)a(l[_],h[_],m[_]);else{d.multiDrawArraysInstancedWEBGL(i,l,0,h,0,m,0,f);let _=0;for(let M=0;M<f;M++)_+=h[M]*m[M];t.update(_,i,1)}}this.setMode=r,this.render=s,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=c}function fd(n,e,t,i){let r;function s(){if(r!==void 0)return r;if(e.has("EXT_texture_filter_anisotropic")===!0){const A=e.get("EXT_texture_filter_anisotropic");r=n.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else r=0;return r}function a(A){return!(A!==Mn&&i.convert(A)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(A){const g=A===er&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(A!==Rn&&i.convert(A)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&A!==Hn&&!g)}function c(A){if(A==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";A="mediump"}return A==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp";const h=c(l);h!==l&&(qe("WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);const f=t.logarithmicDepthBuffer===!0,m=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),d=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),_=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),M=n.getParameter(n.MAX_TEXTURE_SIZE),u=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),p=n.getParameter(n.MAX_VERTEX_ATTRIBS),R=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),T=n.getParameter(n.MAX_VARYING_VECTORS),y=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),S=_>0,v=n.getParameter(n.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:c,textureFormatReadable:a,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:f,reversedDepthBuffer:m,maxTextures:d,maxVertexTextures:_,maxTextureSize:M,maxCubemapSize:u,maxAttributes:p,maxVertexUniforms:R,maxVaryings:T,maxFragmentUniforms:y,vertexTextures:S,maxSamples:v}}function ud(n){const e=this;let t=null,i=0,r=!1,s=!1;const a=new Ti,o=new $e,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(f,m){const d=f.length!==0||m||i!==0||r;return r=m,i=f.length,d},this.beginShadows=function(){s=!0,h(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(f,m){t=h(f,m,0)},this.setState=function(f,m,d){const _=f.clippingPlanes,M=f.clipIntersection,u=f.clipShadows,p=n.get(f);if(!r||_===null||_.length===0||s&&!u)s?h(null):l();else{const R=s?0:i,T=R*4;let y=p.clippingState||null;c.value=y,y=h(_,m,T,d);for(let S=0;S!==T;++S)y[S]=t[S];p.clippingState=y,this.numIntersection=M?this.numPlanes:0,this.numPlanes+=R}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function h(f,m,d,_){const M=f!==null?f.length:0;let u=null;if(M!==0){if(u=c.value,_!==!0||u===null){const p=d+M*4,R=m.matrixWorldInverse;o.getNormalMatrix(R),(u===null||u.length<p)&&(u=new Float32Array(p));for(let T=0,y=d;T!==M;++T,y+=4)a.copy(f[T]).applyMatrix4(R,o),a.normal.toArray(u,y),u[y+3]=a.constant}c.value=u,c.needsUpdate=!0}return e.numPlanes=M,e.numIntersection=0,u}}function dd(n){let e=new WeakMap;function t(a,o){return o===Sa?a.mapping=$i:o===ya&&(a.mapping=Ki),a}function i(a){if(a&&a.isTexture){const o=a.mapping;if(o===Sa||o===ya)if(e.has(a)){const c=e.get(a).texture;return t(c,a.mapping)}else{const c=a.image;if(c&&c.height>0){const l=new Jh(c.height);return l.fromEquirectangularTexture(n,a),e.set(a,l),a.addEventListener("dispose",r),t(l.texture,a.mapping)}else return null}}return a}function r(a){const o=a.target;o.removeEventListener("dispose",r);const c=e.get(o);c!==void 0&&(e.delete(o),c.dispose())}function s(){e=new WeakMap}return{get:i,dispose:s}}const oi=4,cl=[.125,.215,.35,.446,.526,.582],Ai=20,pd=256,dr=new yc,hl=new Ge;let na=null,ia=0,ra=0,sa=!1;const md=new B;class fl{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._sigmas=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(e,t=0,i=.1,r=100,s={}){const{size:a=256,position:o=md}=s;na=this._renderer.getRenderTarget(),ia=this._renderer.getActiveCubeFace(),ra=this._renderer.getActiveMipmapLevel(),sa=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);const c=this._allocateTargets();return c.depthBuffer=!0,this._sceneToCubeUV(e,i,r,c,o),t>0&&this._blur(c,0,0,t),this._applyPMREM(c),this._cleanup(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=pl(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=dl(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(na,ia,ra),this._renderer.xr.enabled=sa,e.scissorTest=!1,Xi(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===$i||e.mapping===Ki?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),na=this._renderer.getRenderTarget(),ia=this._renderer.getActiveCubeFace(),ra=this._renderer.getActiveMipmapLevel(),sa=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const i=t||this._allocateTargets();return this._textureToCubeUV(e,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,i={magFilter:mn,minFilter:mn,generateMipmaps:!1,type:er,format:Mn,colorSpace:Ji,depthBuffer:!1},r=ul(e,t,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=ul(e,t,i);const{_lodMax:s}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods,sigmas:this._sigmas}=gd(s)),this._blurMaterial=vd(s,e,t),this._ggxMaterial=_d(s,e,t)}return r}_compileMaterial(e){const t=new bt(new cn,e);this._renderer.compile(t,dr)}_sceneToCubeUV(e,t,i,r,s){const c=new dn(90,1,t,i),l=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],f=this._renderer,m=f.autoClear,d=f.toneMapping;f.getClearColor(hl),f.toneMapping=li,f.autoClear=!1,f.state.buffers.depth.getReversed()&&(f.setRenderTarget(r),f.clearDepth(),f.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new bt(new rr,new ri({name:"PMREM.Background",side:en,depthWrite:!1,depthTest:!1})));const M=this._backgroundBox,u=M.material;let p=!1;const R=e.background;R?R.isColor&&(u.color.copy(R),e.background=null,p=!0):(u.color.copy(hl),p=!0);for(let T=0;T<6;T++){const y=T%3;y===0?(c.up.set(0,l[T],0),c.position.set(s.x,s.y,s.z),c.lookAt(s.x+h[T],s.y,s.z)):y===1?(c.up.set(0,0,l[T]),c.position.set(s.x,s.y,s.z),c.lookAt(s.x,s.y+h[T],s.z)):(c.up.set(0,l[T],0),c.position.set(s.x,s.y,s.z),c.lookAt(s.x,s.y,s.z+h[T]));const S=this._cubeSize;Xi(r,y*S,T>2?S:0,S,S),f.setRenderTarget(r),p&&f.render(M,c),f.render(e,c)}f.toneMapping=d,f.autoClear=m,e.background=R}_textureToCubeUV(e,t){const i=this._renderer,r=e.mapping===$i||e.mapping===Ki;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=pl()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=dl());const s=r?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=s;const o=s.uniforms;o.envMap.value=e;const c=this._cubeSize;Xi(t,0,0,3*c,2*c),i.setRenderTarget(t),i.render(a,dr)}_applyPMREM(e){const t=this._renderer,i=t.autoClear;t.autoClear=!1;const r=this._lodMeshes.length;for(let s=1;s<r;s++)this._applyGGXFilter(e,s-1,s);t.autoClear=i}_applyGGXFilter(e,t,i){const r=this._renderer,s=this._pingPongRenderTarget,a=this._ggxMaterial,o=this._lodMeshes[i];o.material=a;const c=a.uniforms,l=i/(this._lodMeshes.length-1),h=t/(this._lodMeshes.length-1),f=Math.sqrt(l*l-h*h),m=.05+l*.95,d=f*m,{_lodMax:_}=this,M=this._sizeLods[i],u=3*M*(i>_-oi?i-_+oi:0),p=4*(this._cubeSize-M);c.envMap.value=e.texture,c.roughness.value=d,c.mipInt.value=_-t,Xi(s,u,p,3*M,2*M),r.setRenderTarget(s),r.render(o,dr),c.envMap.value=s.texture,c.roughness.value=0,c.mipInt.value=_-i,Xi(e,u,p,3*M,2*M),r.setRenderTarget(e),r.render(o,dr)}_blur(e,t,i,r,s){const a=this._pingPongRenderTarget;this._halfBlur(e,a,t,i,r,"latitudinal",s),this._halfBlur(a,e,i,i,r,"longitudinal",s)}_halfBlur(e,t,i,r,s,a,o){const c=this._renderer,l=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&wt("blur direction must be either latitudinal or longitudinal!");const h=3,f=this._lodMeshes[r];f.material=l;const m=l.uniforms,d=this._sizeLods[i]-1,_=isFinite(s)?Math.PI/(2*d):2*Math.PI/(2*Ai-1),M=s/_,u=isFinite(s)?1+Math.floor(h*M):Ai;u>Ai&&qe(`sigmaRadians, ${s}, is too large and will clip, as it requested ${u} samples when the maximum is set to ${Ai}`);const p=[];let R=0;for(let A=0;A<Ai;++A){const g=A/M,E=Math.exp(-g*g/2);p.push(E),A===0?R+=E:A<u&&(R+=2*E)}for(let A=0;A<p.length;A++)p[A]=p[A]/R;m.envMap.value=e.texture,m.samples.value=u,m.weights.value=p,m.latitudinal.value=a==="latitudinal",o&&(m.poleAxis.value=o);const{_lodMax:T}=this;m.dTheta.value=_,m.mipInt.value=T-i;const y=this._sizeLods[r],S=3*y*(r>T-oi?r-T+oi:0),v=4*(this._cubeSize-y);Xi(t,S,v,3*y,2*y),c.setRenderTarget(t),c.render(f,dr)}}function gd(n){const e=[],t=[],i=[];let r=n;const s=n-oi+1+cl.length;for(let a=0;a<s;a++){const o=Math.pow(2,r);e.push(o);let c=1/o;a>n-oi?c=cl[a-n+oi-1]:a===0&&(c=0),t.push(c);const l=1/(o-2),h=-l,f=1+l,m=[h,h,f,h,f,f,h,h,f,f,h,f],d=6,_=6,M=3,u=2,p=1,R=new Float32Array(M*_*d),T=new Float32Array(u*_*d),y=new Float32Array(p*_*d);for(let v=0;v<d;v++){const A=v%3*2/3-1,g=v>2?0:-1,E=[A,g,0,A+2/3,g,0,A+2/3,g+1,0,A,g,0,A+2/3,g+1,0,A,g+1,0];R.set(E,M*_*v),T.set(m,u*_*v);const x=[v,v,v,v,v,v];y.set(x,p*_*v)}const S=new cn;S.setAttribute("position",new tn(R,M)),S.setAttribute("uv",new tn(T,u)),S.setAttribute("faceIndex",new tn(y,p)),i.push(new bt(S,null)),r>oi&&r--}return{lodMeshes:i,sizeLods:e,sigmas:t}}function ul(n,e,t){const i=new Ci(n,e,t);return i.texture.mapping=xs,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function Xi(n,e,t,i,r){n.viewport.set(e,t,i,r),n.scissor.set(e,t,i,r)}function _d(n,e,t){return new Pn({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:pd,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:Ms(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float roughness;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359

			// Van der Corput radical inverse
			float radicalInverse_VdC(uint bits) {
				bits = (bits << 16u) | (bits >> 16u);
				bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
				bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
				bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
				bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
				return float(bits) * 2.3283064365386963e-10; // / 0x100000000
			}

			// Hammersley sequence
			vec2 hammersley(uint i, uint N) {
				return vec2(float(i) / float(N), radicalInverse_VdC(i));
			}

			// GGX VNDF importance sampling (Eric Heitz 2018)
			// "Sampling the GGX Distribution of Visible Normals"
			// https://jcgt.org/published/0007/04/01/
			vec3 importanceSampleGGX_VNDF(vec2 Xi, vec3 V, float roughness) {
				float alpha = roughness * roughness;

				// Section 3.2: Transform view direction to hemisphere configuration
				vec3 Vh = normalize(vec3(alpha * V.x, alpha * V.y, V.z));

				// Section 4.1: Orthonormal basis
				float lensq = Vh.x * Vh.x + Vh.y * Vh.y;
				vec3 T1 = lensq > 0.0 ? vec3(-Vh.y, Vh.x, 0.0) / sqrt(lensq) : vec3(1.0, 0.0, 0.0);
				vec3 T2 = cross(Vh, T1);

				// Section 4.2: Parameterization of projected area
				float r = sqrt(Xi.x);
				float phi = 2.0 * PI * Xi.y;
				float t1 = r * cos(phi);
				float t2 = r * sin(phi);
				float s = 0.5 * (1.0 + Vh.z);
				t2 = (1.0 - s) * sqrt(1.0 - t1 * t1) + s * t2;

				// Section 4.3: Reprojection onto hemisphere
				vec3 Nh = t1 * T1 + t2 * T2 + sqrt(max(0.0, 1.0 - t1 * t1 - t2 * t2)) * Vh;

				// Section 3.4: Transform back to ellipsoid configuration
				return normalize(vec3(alpha * Nh.x, alpha * Nh.y, max(0.0, Nh.z)));
			}

			void main() {
				vec3 N = normalize(vOutputDirection);
				vec3 V = N; // Assume view direction equals normal for pre-filtering

				vec3 prefilteredColor = vec3(0.0);
				float totalWeight = 0.0;

				// For very low roughness, just sample the environment directly
				if (roughness < 0.001) {
					gl_FragColor = vec4(bilinearCubeUV(envMap, N, mipInt), 1.0);
					return;
				}

				// Tangent space basis for VNDF sampling
				vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
				vec3 tangent = normalize(cross(up, N));
				vec3 bitangent = cross(N, tangent);

				for(uint i = 0u; i < uint(GGX_SAMPLES); i++) {
					vec2 Xi = hammersley(i, uint(GGX_SAMPLES));

					// For PMREM, V = N, so in tangent space V is always (0, 0, 1)
					vec3 H_tangent = importanceSampleGGX_VNDF(Xi, vec3(0.0, 0.0, 1.0), roughness);

					// Transform H back to world space
					vec3 H = normalize(tangent * H_tangent.x + bitangent * H_tangent.y + N * H_tangent.z);
					vec3 L = normalize(2.0 * dot(V, H) * H - V);

					float NdotL = max(dot(N, L), 0.0);

					if(NdotL > 0.0) {
						// Sample environment at fixed mip level
						// VNDF importance sampling handles the distribution filtering
						vec3 sampleColor = bilinearCubeUV(envMap, L, mipInt);

						// Weight by NdotL for the split-sum approximation
						// VNDF PDF naturally accounts for the visible microfacet distribution
						prefilteredColor += sampleColor * NdotL;
						totalWeight += NdotL;
					}
				}

				if (totalWeight > 0.0) {
					prefilteredColor = prefilteredColor / totalWeight;
				}

				gl_FragColor = vec4(prefilteredColor, 1.0);
			}
		`,blending:Wn,depthTest:!1,depthWrite:!1})}function vd(n,e,t){const i=new Float32Array(Ai),r=new B(0,1,0);return new Pn({name:"SphericalGaussianBlur",defines:{n:Ai,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:r}},vertexShader:Ms(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Wn,depthTest:!1,depthWrite:!1})}function dl(){return new Pn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Ms(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Wn,depthTest:!1,depthWrite:!1})}function pl(){return new Pn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Ms(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Wn,depthTest:!1,depthWrite:!1})}function Ms(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function xd(n){let e=new WeakMap,t=null;function i(o){if(o&&o.isTexture){const c=o.mapping,l=c===Sa||c===ya,h=c===$i||c===Ki;if(l||h){let f=e.get(o);const m=f!==void 0?f.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==m)return t===null&&(t=new fl(n)),f=l?t.fromEquirectangular(o,f):t.fromCubemap(o,f),f.texture.pmremVersion=o.pmremVersion,e.set(o,f),f.texture;if(f!==void 0)return f.texture;{const d=o.image;return l&&d&&d.height>0||h&&d&&r(d)?(t===null&&(t=new fl(n)),f=l?t.fromEquirectangular(o):t.fromCubemap(o),f.texture.pmremVersion=o.pmremVersion,e.set(o,f),o.addEventListener("dispose",s),f.texture):null}}}return o}function r(o){let c=0;const l=6;for(let h=0;h<l;h++)o[h]!==void 0&&c++;return c===l}function s(o){const c=o.target;c.removeEventListener("dispose",s);const l=e.get(c);l!==void 0&&(e.delete(c),l.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:i,dispose:a}}function bd(n){const e={};function t(i){if(e[i]!==void 0)return e[i];const r=n.getExtension(i);return e[i]=r,r}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){const r=t(i);return r===null&&Cr("WebGLRenderer: "+i+" extension not supported."),r}}}function Md(n,e,t,i){const r={},s=new WeakMap;function a(f){const m=f.target;m.index!==null&&e.remove(m.index);for(const _ in m.attributes)e.remove(m.attributes[_]);m.removeEventListener("dispose",a),delete r[m.id];const d=s.get(m);d&&(e.remove(d),s.delete(m)),i.releaseStatesOfGeometry(m),m.isInstancedBufferGeometry===!0&&delete m._maxInstanceCount,t.memory.geometries--}function o(f,m){return r[m.id]===!0||(m.addEventListener("dispose",a),r[m.id]=!0,t.memory.geometries++),m}function c(f){const m=f.attributes;for(const d in m)e.update(m[d],n.ARRAY_BUFFER)}function l(f){const m=[],d=f.index,_=f.attributes.position;let M=0;if(d!==null){const R=d.array;M=d.version;for(let T=0,y=R.length;T<y;T+=3){const S=R[T+0],v=R[T+1],A=R[T+2];m.push(S,v,v,A,A,S)}}else if(_!==void 0){const R=_.array;M=_.version;for(let T=0,y=R.length/3-1;T<y;T+=3){const S=T+0,v=T+1,A=T+2;m.push(S,v,v,A,A,S)}}else return;const u=new(oc(m)?fc:hc)(m,1);u.version=M;const p=s.get(f);p&&e.remove(p),s.set(f,u)}function h(f){const m=s.get(f);if(m){const d=f.index;d!==null&&m.version<d.version&&l(f)}else l(f);return s.get(f)}return{get:o,update:c,getWireframeAttribute:h}}function Sd(n,e,t){let i;function r(m){i=m}let s,a;function o(m){s=m.type,a=m.bytesPerElement}function c(m,d){n.drawElements(i,d,s,m*a),t.update(d,i,1)}function l(m,d,_){_!==0&&(n.drawElementsInstanced(i,d,s,m*a,_),t.update(d,i,_))}function h(m,d,_){if(_===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,d,0,s,m,0,_);let u=0;for(let p=0;p<_;p++)u+=d[p];t.update(u,i,1)}function f(m,d,_,M){if(_===0)return;const u=e.get("WEBGL_multi_draw");if(u===null)for(let p=0;p<m.length;p++)l(m[p]/a,d[p],M[p]);else{u.multiDrawElementsInstancedWEBGL(i,d,0,s,m,0,M,0,_);let p=0;for(let R=0;R<_;R++)p+=d[R]*M[R];t.update(p,i,1)}}this.setMode=r,this.setIndex=o,this.render=c,this.renderInstances=l,this.renderMultiDraw=h,this.renderMultiDrawInstances=f}function yd(n){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(s,a,o){switch(t.calls++,a){case n.TRIANGLES:t.triangles+=o*(s/3);break;case n.LINES:t.lines+=o*(s/2);break;case n.LINE_STRIP:t.lines+=o*(s-1);break;case n.LINE_LOOP:t.lines+=o*s;break;case n.POINTS:t.points+=o*s;break;default:wt("WebGLInfo: Unknown draw mode:",a);break}}function r(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:r,update:i}}function Td(n,e,t){const i=new WeakMap,r=new Rt;function s(a,o,c){const l=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,f=h!==void 0?h.length:0;let m=i.get(o);if(m===void 0||m.count!==f){let E=function(){A.dispose(),i.delete(o),o.removeEventListener("dispose",E)};m!==void 0&&m.texture.dispose();const d=o.morphAttributes.position!==void 0,_=o.morphAttributes.normal!==void 0,M=o.morphAttributes.color!==void 0,u=o.morphAttributes.position||[],p=o.morphAttributes.normal||[],R=o.morphAttributes.color||[];let T=0;d===!0&&(T=1),_===!0&&(T=2),M===!0&&(T=3);let y=o.attributes.position.count*T,S=1;y>e.maxTextureSize&&(S=Math.ceil(y/e.maxTextureSize),y=e.maxTextureSize);const v=new Float32Array(y*S*4*f),A=new lc(v,y,S,f);A.type=Hn,A.needsUpdate=!0;const g=T*4;for(let x=0;x<f;x++){const C=u[x],D=p[x],L=R[x],k=y*S*4*x;for(let H=0;H<C.count;H++){const F=H*g;d===!0&&(r.fromBufferAttribute(C,H),v[k+F+0]=r.x,v[k+F+1]=r.y,v[k+F+2]=r.z,v[k+F+3]=0),_===!0&&(r.fromBufferAttribute(D,H),v[k+F+4]=r.x,v[k+F+5]=r.y,v[k+F+6]=r.z,v[k+F+7]=0),M===!0&&(r.fromBufferAttribute(L,H),v[k+F+8]=r.x,v[k+F+9]=r.y,v[k+F+10]=r.z,v[k+F+11]=L.itemSize===4?r.w:1)}}m={count:f,texture:A,size:new Ne(y,S)},i.set(o,m),o.addEventListener("dispose",E)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)c.getUniforms().setValue(n,"morphTexture",a.morphTexture,t);else{let d=0;for(let M=0;M<l.length;M++)d+=l[M];const _=o.morphTargetsRelative?1:1-d;c.getUniforms().setValue(n,"morphTargetBaseInfluence",_),c.getUniforms().setValue(n,"morphTargetInfluences",l)}c.getUniforms().setValue(n,"morphTargetsTexture",m.texture,t),c.getUniforms().setValue(n,"morphTargetsTextureSize",m.size)}return{update:s}}function Ed(n,e,t,i){let r=new WeakMap;function s(c){const l=i.render.frame,h=c.geometry,f=e.get(c,h);if(r.get(f)!==l&&(e.update(f),r.set(f,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",o)===!1&&c.addEventListener("dispose",o),r.get(c)!==l&&(t.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,n.ARRAY_BUFFER),r.set(c,l))),c.isSkinnedMesh){const m=c.skeleton;r.get(m)!==l&&(m.update(),r.set(m,l))}return f}function a(){r=new WeakMap}function o(c){const l=c.target;l.removeEventListener("dispose",o),t.remove(l.instanceMatrix),l.instanceColor!==null&&t.remove(l.instanceColor)}return{update:s,dispose:a}}const Ec=new Gt,ml=new gc(1,1),Ac=new lc,wc=new Uh,Rc=new pc,gl=[],_l=[],vl=new Float32Array(16),xl=new Float32Array(9),bl=new Float32Array(4);function sr(n,e,t){const i=n[0];if(i<=0||i>0)return n;const r=e*t;let s=gl[r];if(s===void 0&&(s=new Float32Array(r),gl[r]=s),e!==0){i.toArray(s,0);for(let a=1,o=0;a!==e;++a)o+=t,n[a].toArray(s,o)}return s}function Ut(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function Nt(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function Ss(n,e){let t=_l[e];t===void 0&&(t=new Int32Array(e),_l[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function Ad(n,e){const t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function wd(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ut(t,e))return;n.uniform2fv(this.addr,e),Nt(t,e)}}function Rd(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Ut(t,e))return;n.uniform3fv(this.addr,e),Nt(t,e)}}function Cd(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ut(t,e))return;n.uniform4fv(this.addr,e),Nt(t,e)}}function Pd(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(Ut(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),Nt(t,e)}else{if(Ut(t,i))return;bl.set(i),n.uniformMatrix2fv(this.addr,!1,bl),Nt(t,i)}}function Ld(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(Ut(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),Nt(t,e)}else{if(Ut(t,i))return;xl.set(i),n.uniformMatrix3fv(this.addr,!1,xl),Nt(t,i)}}function Dd(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(Ut(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),Nt(t,e)}else{if(Ut(t,i))return;vl.set(i),n.uniformMatrix4fv(this.addr,!1,vl),Nt(t,i)}}function Id(n,e){const t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function Ud(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ut(t,e))return;n.uniform2iv(this.addr,e),Nt(t,e)}}function Nd(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Ut(t,e))return;n.uniform3iv(this.addr,e),Nt(t,e)}}function Fd(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ut(t,e))return;n.uniform4iv(this.addr,e),Nt(t,e)}}function Od(n,e){const t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function Bd(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ut(t,e))return;n.uniform2uiv(this.addr,e),Nt(t,e)}}function kd(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Ut(t,e))return;n.uniform3uiv(this.addr,e),Nt(t,e)}}function zd(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ut(t,e))return;n.uniform4uiv(this.addr,e),Nt(t,e)}}function Vd(n,e,t){const i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r);let s;this.type===n.SAMPLER_2D_SHADOW?(ml.compareFunction=ac,s=ml):s=Ec,t.setTexture2D(e||s,r)}function Gd(n,e,t){const i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),t.setTexture3D(e||wc,r)}function Hd(n,e,t){const i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),t.setTextureCube(e||Rc,r)}function Wd(n,e,t){const i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),t.setTexture2DArray(e||Ac,r)}function Xd(n){switch(n){case 5126:return Ad;case 35664:return wd;case 35665:return Rd;case 35666:return Cd;case 35674:return Pd;case 35675:return Ld;case 35676:return Dd;case 5124:case 35670:return Id;case 35667:case 35671:return Ud;case 35668:case 35672:return Nd;case 35669:case 35673:return Fd;case 5125:return Od;case 36294:return Bd;case 36295:return kd;case 36296:return zd;case 35678:case 36198:case 36298:case 36306:case 35682:return Vd;case 35679:case 36299:case 36307:return Gd;case 35680:case 36300:case 36308:case 36293:return Hd;case 36289:case 36303:case 36311:case 36292:return Wd}}function qd(n,e){n.uniform1fv(this.addr,e)}function Yd(n,e){const t=sr(e,this.size,2);n.uniform2fv(this.addr,t)}function jd(n,e){const t=sr(e,this.size,3);n.uniform3fv(this.addr,t)}function $d(n,e){const t=sr(e,this.size,4);n.uniform4fv(this.addr,t)}function Kd(n,e){const t=sr(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function Jd(n,e){const t=sr(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function Zd(n,e){const t=sr(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function Qd(n,e){n.uniform1iv(this.addr,e)}function ep(n,e){n.uniform2iv(this.addr,e)}function tp(n,e){n.uniform3iv(this.addr,e)}function np(n,e){n.uniform4iv(this.addr,e)}function ip(n,e){n.uniform1uiv(this.addr,e)}function rp(n,e){n.uniform2uiv(this.addr,e)}function sp(n,e){n.uniform3uiv(this.addr,e)}function ap(n,e){n.uniform4uiv(this.addr,e)}function op(n,e,t){const i=this.cache,r=e.length,s=Ss(t,r);Ut(i,s)||(n.uniform1iv(this.addr,s),Nt(i,s));for(let a=0;a!==r;++a)t.setTexture2D(e[a]||Ec,s[a])}function lp(n,e,t){const i=this.cache,r=e.length,s=Ss(t,r);Ut(i,s)||(n.uniform1iv(this.addr,s),Nt(i,s));for(let a=0;a!==r;++a)t.setTexture3D(e[a]||wc,s[a])}function cp(n,e,t){const i=this.cache,r=e.length,s=Ss(t,r);Ut(i,s)||(n.uniform1iv(this.addr,s),Nt(i,s));for(let a=0;a!==r;++a)t.setTextureCube(e[a]||Rc,s[a])}function hp(n,e,t){const i=this.cache,r=e.length,s=Ss(t,r);Ut(i,s)||(n.uniform1iv(this.addr,s),Nt(i,s));for(let a=0;a!==r;++a)t.setTexture2DArray(e[a]||Ac,s[a])}function fp(n){switch(n){case 5126:return qd;case 35664:return Yd;case 35665:return jd;case 35666:return $d;case 35674:return Kd;case 35675:return Jd;case 35676:return Zd;case 5124:case 35670:return Qd;case 35667:case 35671:return ep;case 35668:case 35672:return tp;case 35669:case 35673:return np;case 5125:return ip;case 36294:return rp;case 36295:return sp;case 36296:return ap;case 35678:case 36198:case 36298:case 36306:case 35682:return op;case 35679:case 36299:case 36307:return lp;case 35680:case 36300:case 36308:case 36293:return cp;case 36289:case 36303:case 36311:case 36292:return hp}}class up{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=Xd(t.type)}}class dp{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=fp(t.type)}}class pp{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){const r=this.seq;for(let s=0,a=r.length;s!==a;++s){const o=r[s];o.setValue(e,t[o.id],i)}}}const aa=/(\w+)(\])?(\[|\.)?/g;function Ml(n,e){n.seq.push(e),n.map[e.id]=e}function mp(n,e,t){const i=n.name,r=i.length;for(aa.lastIndex=0;;){const s=aa.exec(i),a=aa.lastIndex;let o=s[1];const c=s[2]==="]",l=s[3];if(c&&(o=o|0),l===void 0||l==="["&&a+2===r){Ml(t,l===void 0?new up(o,n,e):new dp(o,n,e));break}else{let f=t.map[o];f===void 0&&(f=new pp(o),Ml(t,f)),t=f}}}class fs{constructor(e,t){this.seq=[],this.map={};const i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<i;++r){const s=e.getActiveUniform(t,r),a=e.getUniformLocation(t,s.name);mp(s,a,this)}}setValue(e,t,i,r){const s=this.map[t];s!==void 0&&s.setValue(e,i,r)}setOptional(e,t,i){const r=t[i];r!==void 0&&this.setValue(e,i,r)}static upload(e,t,i,r){for(let s=0,a=t.length;s!==a;++s){const o=t[s],c=i[o.id];c.needsUpdate!==!1&&o.setValue(e,c.value,r)}}static seqWithValue(e,t){const i=[];for(let r=0,s=e.length;r!==s;++r){const a=e[r];a.id in t&&i.push(a)}return i}}function Sl(n,e,t){const i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}const gp=37297;let _p=0;function vp(n,e){const t=n.split(`
`),i=[],r=Math.max(e-6,0),s=Math.min(e+6,t.length);for(let a=r;a<s;a++){const o=a+1;i.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return i.join(`
`)}const yl=new $e;function xp(n){ot._getMatrix(yl,ot.workingColorSpace,n);const e=`mat3( ${yl.elements.map(t=>t.toFixed(4))} )`;switch(ot.getTransfer(n)){case ms:return[e,"LinearTransferOETF"];case gt:return[e,"sRGBTransferOETF"];default:return qe("WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function Tl(n,e,t){const i=n.getShaderParameter(e,n.COMPILE_STATUS),s=(n.getShaderInfoLog(e)||"").trim();if(i&&s==="")return"";const a=/ERROR: 0:(\d+)/.exec(s);if(a){const o=parseInt(a[1]);return t.toUpperCase()+`

`+s+`

`+vp(n.getShaderSource(e),o)}else return s}function bp(n,e){const t=xp(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function Mp(n,e){let t;switch(e){case ch:t="Linear";break;case hh:t="Reinhard";break;case fh:t="Cineon";break;case uh:t="ACESFilmic";break;case ph:t="AgX";break;case mh:t="Neutral";break;case dh:t="Custom";break;default:qe("WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const Qr=new B;function Sp(){ot.getLuminanceCoefficients(Qr);const n=Qr.x.toFixed(4),e=Qr.y.toFixed(4),t=Qr.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function yp(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(mr).join(`
`)}function Tp(n){const e=[];for(const t in n){const i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function Ep(n,e){const t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let r=0;r<i;r++){const s=n.getActiveAttrib(e,r),a=s.name;let o=1;s.type===n.FLOAT_MAT2&&(o=2),s.type===n.FLOAT_MAT3&&(o=3),s.type===n.FLOAT_MAT4&&(o=4),t[a]={type:s.type,location:n.getAttribLocation(e,a),locationSize:o}}return t}function mr(n){return n!==""}function El(n,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Al(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const Ap=/^[ \t]*#include +<([\w\d./]+)>/gm;function no(n){return n.replace(Ap,Rp)}const wp=new Map;function Rp(n,e){let t=Ke[e];if(t===void 0){const i=wp.get(e);if(i!==void 0)t=Ke[i],qe('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,i);else throw new Error("Can not resolve #include <"+e+">")}return no(t)}const Cp=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function wl(n){return n.replace(Cp,Pp)}function Pp(n,e,t,i){let r="";for(let s=parseInt(e);s<parseInt(t);s++)r+=i.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return r}function Rl(n){let e=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?e+=`
#define HIGH_PRECISION`:n.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function Lp(n){let e="SHADOWMAP_TYPE_BASIC";return n.shadowMapType===Yl?e="SHADOWMAP_TYPE_PCF":n.shadowMapType===jl?e="SHADOWMAP_TYPE_PCF_SOFT":n.shadowMapType===kn&&(e="SHADOWMAP_TYPE_VSM"),e}function Dp(n){let e="ENVMAP_TYPE_CUBE";if(n.envMap)switch(n.envMapMode){case $i:case Ki:e="ENVMAP_TYPE_CUBE";break;case xs:e="ENVMAP_TYPE_CUBE_UV";break}return e}function Ip(n){let e="ENVMAP_MODE_REFLECTION";if(n.envMap)switch(n.envMapMode){case Ki:e="ENVMAP_MODE_REFRACTION";break}return e}function Up(n){let e="ENVMAP_BLENDING_NONE";if(n.envMap)switch(n.combine){case lo:e="ENVMAP_BLENDING_MULTIPLY";break;case oh:e="ENVMAP_BLENDING_MIX";break;case lh:e="ENVMAP_BLENDING_ADD";break}return e}function Np(n){const e=n.envMapCubeUVHeight;if(e===null)return null;const t=Math.log2(e)-2,i=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:i,maxMip:t}}function Fp(n,e,t,i){const r=n.getContext(),s=t.defines;let a=t.vertexShader,o=t.fragmentShader;const c=Lp(t),l=Dp(t),h=Ip(t),f=Up(t),m=Np(t),d=yp(t),_=Tp(s),M=r.createProgram();let u,p,R=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(u=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,_].filter(mr).join(`
`),u.length>0&&(u+=`
`),p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,_].filter(mr).join(`
`),p.length>0&&(p+=`
`)):(u=[Rl(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,_,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(mr).join(`
`),p=[Rl(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,_,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+h:"",t.envMap?"#define "+f:"",m?"#define CUBEUV_TEXEL_WIDTH "+m.texelWidth:"",m?"#define CUBEUV_TEXEL_HEIGHT "+m.texelHeight:"",m?"#define CUBEUV_MAX_MIP "+m.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==li?"#define TONE_MAPPING":"",t.toneMapping!==li?Ke.tonemapping_pars_fragment:"",t.toneMapping!==li?Mp("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Ke.colorspace_pars_fragment,bp("linearToOutputTexel",t.outputColorSpace),Sp(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(mr).join(`
`)),a=no(a),a=El(a,t),a=Al(a,t),o=no(o),o=El(o,t),o=Al(o,t),a=wl(a),o=wl(o),t.isRawShaderMaterial!==!0&&(R=`#version 300 es
`,u=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+u,p=["#define varying in",t.glslVersion===No?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===No?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);const T=R+u+a,y=R+p+o,S=Sl(r,r.VERTEX_SHADER,T),v=Sl(r,r.FRAGMENT_SHADER,y);r.attachShader(M,S),r.attachShader(M,v),t.index0AttributeName!==void 0?r.bindAttribLocation(M,0,t.index0AttributeName):t.morphTargets===!0&&r.bindAttribLocation(M,0,"position"),r.linkProgram(M);function A(C){if(n.debug.checkShaderErrors){const D=r.getProgramInfoLog(M)||"",L=r.getShaderInfoLog(S)||"",k=r.getShaderInfoLog(v)||"",H=D.trim(),F=L.trim(),Q=k.trim();let O=!0,ee=!0;if(r.getProgramParameter(M,r.LINK_STATUS)===!1)if(O=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(r,M,S,v);else{const re=Tl(r,S,"vertex"),be=Tl(r,v,"fragment");wt("THREE.WebGLProgram: Shader Error "+r.getError()+" - VALIDATE_STATUS "+r.getProgramParameter(M,r.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+H+`
`+re+`
`+be)}else H!==""?qe("WebGLProgram: Program Info Log:",H):(F===""||Q==="")&&(ee=!1);ee&&(C.diagnostics={runnable:O,programLog:H,vertexShader:{log:F,prefix:u},fragmentShader:{log:Q,prefix:p}})}r.deleteShader(S),r.deleteShader(v),g=new fs(r,M),E=Ep(r,M)}let g;this.getUniforms=function(){return g===void 0&&A(this),g};let E;this.getAttributes=function(){return E===void 0&&A(this),E};let x=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return x===!1&&(x=r.getProgramParameter(M,gp)),x},this.destroy=function(){i.releaseStatesOfProgram(this),r.deleteProgram(M),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=_p++,this.cacheKey=e,this.usedTimes=1,this.program=M,this.vertexShader=S,this.fragmentShader=v,this}let Op=0;class Bp{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){const t=e.vertexShader,i=e.fragmentShader,r=this._getShaderStage(t),s=this._getShaderStage(i),a=this._getShaderCacheForMaterial(e);return a.has(r)===!1&&(a.add(r),r.usedTimes++),a.has(s)===!1&&(a.add(s),s.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){const t=this.shaderCache;let i=t.get(e);return i===void 0&&(i=new kp(e),t.set(e,i)),i}}class kp{constructor(e){this.id=Op++,this.code=e,this.usedTimes=0}}function zp(n,e,t,i,r,s,a){const o=new xo,c=new Bp,l=new Set,h=[],f=r.logarithmicDepthBuffer,m=r.vertexTextures;let d=r.precision;const _={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function M(E){return l.add(E),E===0?"uv":`uv${E}`}function u(E,x,C,D,L){const k=D.fog,H=L.geometry,F=E.isMeshStandardMaterial?D.environment:null,Q=(E.isMeshStandardMaterial?t:e).get(E.envMap||F),O=Q&&Q.mapping===xs?Q.image.height:null,ee=_[E.type];E.precision!==null&&(d=r.getMaxPrecision(E.precision),d!==E.precision&&qe("WebGLProgram.getParameters:",E.precision,"not supported, using",d,"instead."));const re=H.morphAttributes.position||H.morphAttributes.normal||H.morphAttributes.color,be=re!==void 0?re.length:0;let ze=0;H.morphAttributes.position!==void 0&&(ze=1),H.morphAttributes.normal!==void 0&&(ze=2),H.morphAttributes.color!==void 0&&(ze=3);let Je,st,lt,ne;if(ee){const Pe=En[ee];Je=Pe.vertexShader,st=Pe.fragmentShader}else Je=E.vertexShader,st=E.fragmentShader,c.update(E),lt=c.getVertexShaderID(E),ne=c.getFragmentShaderID(E);const se=n.getRenderTarget(),_e=n.state.buffers.depth.getReversed(),Ie=L.isInstancedMesh===!0,Re=L.isBatchedMesh===!0,Ye=!!E.map,ut=!!E.matcap,He=!!Q,ft=!!E.aoMap,U=!!E.lightMap,Ve=!!E.bumpMap,We=!!E.normalMap,tt=!!E.displacementMap,ve=!!E.emissiveMap,dt=!!E.metalnessMap,Ce=!!E.roughnessMap,oe=E.anisotropy>0,P=E.clearcoat>0,b=E.dispersion>0,G=E.iridescence>0,te=E.sheen>0,ae=E.transmission>0,Y=oe&&!!E.anisotropyMap,Te=P&&!!E.clearcoatMap,de=P&&!!E.clearcoatNormalMap,we=P&&!!E.clearcoatRoughnessMap,Se=G&&!!E.iridescenceMap,ie=G&&!!E.iridescenceThicknessMap,K=te&&!!E.sheenColorMap,fe=te&&!!E.sheenRoughnessMap,me=!!E.specularMap,le=!!E.specularColorMap,Me=!!E.specularIntensityMap,I=ae&&!!E.transmissionMap,N=ae&&!!E.thicknessMap,W=!!E.gradientMap,Z=!!E.alphaMap,q=E.alphaTest>0,j=!!E.alphaHash,he=!!E.extensions;let ue=li;E.toneMapped&&(se===null||se.isXRRenderTarget===!0)&&(ue=n.toneMapping);const Le={shaderID:ee,shaderType:E.type,shaderName:E.name,vertexShader:Je,fragmentShader:st,defines:E.defines,customVertexShaderID:lt,customFragmentShaderID:ne,isRawShaderMaterial:E.isRawShaderMaterial===!0,glslVersion:E.glslVersion,precision:d,batching:Re,batchingColor:Re&&L._colorsTexture!==null,instancing:Ie,instancingColor:Ie&&L.instanceColor!==null,instancingMorph:Ie&&L.morphTexture!==null,supportsVertexTextures:m,outputColorSpace:se===null?n.outputColorSpace:se.isXRRenderTarget===!0?se.texture.colorSpace:Ji,alphaToCoverage:!!E.alphaToCoverage,map:Ye,matcap:ut,envMap:He,envMapMode:He&&Q.mapping,envMapCubeUVHeight:O,aoMap:ft,lightMap:U,bumpMap:Ve,normalMap:We,displacementMap:m&&tt,emissiveMap:ve,normalMapObjectSpace:We&&E.normalMapType===vh,normalMapTangentSpace:We&&E.normalMapType===sc,metalnessMap:dt,roughnessMap:Ce,anisotropy:oe,anisotropyMap:Y,clearcoat:P,clearcoatMap:Te,clearcoatNormalMap:de,clearcoatRoughnessMap:we,dispersion:b,iridescence:G,iridescenceMap:Se,iridescenceThicknessMap:ie,sheen:te,sheenColorMap:K,sheenRoughnessMap:fe,specularMap:me,specularColorMap:le,specularIntensityMap:Me,transmission:ae,transmissionMap:I,thicknessMap:N,gradientMap:W,opaque:E.transparent===!1&&E.blending===qi&&E.alphaToCoverage===!1,alphaMap:Z,alphaTest:q,alphaHash:j,combine:E.combine,mapUv:Ye&&M(E.map.channel),aoMapUv:ft&&M(E.aoMap.channel),lightMapUv:U&&M(E.lightMap.channel),bumpMapUv:Ve&&M(E.bumpMap.channel),normalMapUv:We&&M(E.normalMap.channel),displacementMapUv:tt&&M(E.displacementMap.channel),emissiveMapUv:ve&&M(E.emissiveMap.channel),metalnessMapUv:dt&&M(E.metalnessMap.channel),roughnessMapUv:Ce&&M(E.roughnessMap.channel),anisotropyMapUv:Y&&M(E.anisotropyMap.channel),clearcoatMapUv:Te&&M(E.clearcoatMap.channel),clearcoatNormalMapUv:de&&M(E.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:we&&M(E.clearcoatRoughnessMap.channel),iridescenceMapUv:Se&&M(E.iridescenceMap.channel),iridescenceThicknessMapUv:ie&&M(E.iridescenceThicknessMap.channel),sheenColorMapUv:K&&M(E.sheenColorMap.channel),sheenRoughnessMapUv:fe&&M(E.sheenRoughnessMap.channel),specularMapUv:me&&M(E.specularMap.channel),specularColorMapUv:le&&M(E.specularColorMap.channel),specularIntensityMapUv:Me&&M(E.specularIntensityMap.channel),transmissionMapUv:I&&M(E.transmissionMap.channel),thicknessMapUv:N&&M(E.thicknessMap.channel),alphaMapUv:Z&&M(E.alphaMap.channel),vertexTangents:!!H.attributes.tangent&&(We||oe),vertexColors:E.vertexColors,vertexAlphas:E.vertexColors===!0&&!!H.attributes.color&&H.attributes.color.itemSize===4,pointsUvs:L.isPoints===!0&&!!H.attributes.uv&&(Ye||Z),fog:!!k,useFog:E.fog===!0,fogExp2:!!k&&k.isFogExp2,flatShading:E.flatShading===!0&&E.wireframe===!1,sizeAttenuation:E.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:_e,skinning:L.isSkinnedMesh===!0,morphTargets:H.morphAttributes.position!==void 0,morphNormals:H.morphAttributes.normal!==void 0,morphColors:H.morphAttributes.color!==void 0,morphTargetsCount:be,morphTextureStride:ze,numDirLights:x.directional.length,numPointLights:x.point.length,numSpotLights:x.spot.length,numSpotLightMaps:x.spotLightMap.length,numRectAreaLights:x.rectArea.length,numHemiLights:x.hemi.length,numDirLightShadows:x.directionalShadowMap.length,numPointLightShadows:x.pointShadowMap.length,numSpotLightShadows:x.spotShadowMap.length,numSpotLightShadowsWithMaps:x.numSpotLightShadowsWithMaps,numLightProbes:x.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:E.dithering,shadowMapEnabled:n.shadowMap.enabled&&C.length>0,shadowMapType:n.shadowMap.type,toneMapping:ue,decodeVideoTexture:Ye&&E.map.isVideoTexture===!0&&ot.getTransfer(E.map.colorSpace)===gt,decodeVideoTextureEmissive:ve&&E.emissiveMap.isVideoTexture===!0&&ot.getTransfer(E.emissiveMap.colorSpace)===gt,premultipliedAlpha:E.premultipliedAlpha,doubleSided:E.side===xn,flipSided:E.side===en,useDepthPacking:E.depthPacking>=0,depthPacking:E.depthPacking||0,index0AttributeName:E.index0AttributeName,extensionClipCullDistance:he&&E.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(he&&E.extensions.multiDraw===!0||Re)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:E.customProgramCacheKey()};return Le.vertexUv1s=l.has(1),Le.vertexUv2s=l.has(2),Le.vertexUv3s=l.has(3),l.clear(),Le}function p(E){const x=[];if(E.shaderID?x.push(E.shaderID):(x.push(E.customVertexShaderID),x.push(E.customFragmentShaderID)),E.defines!==void 0)for(const C in E.defines)x.push(C),x.push(E.defines[C]);return E.isRawShaderMaterial===!1&&(R(x,E),T(x,E),x.push(n.outputColorSpace)),x.push(E.customProgramCacheKey),x.join()}function R(E,x){E.push(x.precision),E.push(x.outputColorSpace),E.push(x.envMapMode),E.push(x.envMapCubeUVHeight),E.push(x.mapUv),E.push(x.alphaMapUv),E.push(x.lightMapUv),E.push(x.aoMapUv),E.push(x.bumpMapUv),E.push(x.normalMapUv),E.push(x.displacementMapUv),E.push(x.emissiveMapUv),E.push(x.metalnessMapUv),E.push(x.roughnessMapUv),E.push(x.anisotropyMapUv),E.push(x.clearcoatMapUv),E.push(x.clearcoatNormalMapUv),E.push(x.clearcoatRoughnessMapUv),E.push(x.iridescenceMapUv),E.push(x.iridescenceThicknessMapUv),E.push(x.sheenColorMapUv),E.push(x.sheenRoughnessMapUv),E.push(x.specularMapUv),E.push(x.specularColorMapUv),E.push(x.specularIntensityMapUv),E.push(x.transmissionMapUv),E.push(x.thicknessMapUv),E.push(x.combine),E.push(x.fogExp2),E.push(x.sizeAttenuation),E.push(x.morphTargetsCount),E.push(x.morphAttributeCount),E.push(x.numDirLights),E.push(x.numPointLights),E.push(x.numSpotLights),E.push(x.numSpotLightMaps),E.push(x.numHemiLights),E.push(x.numRectAreaLights),E.push(x.numDirLightShadows),E.push(x.numPointLightShadows),E.push(x.numSpotLightShadows),E.push(x.numSpotLightShadowsWithMaps),E.push(x.numLightProbes),E.push(x.shadowMapType),E.push(x.toneMapping),E.push(x.numClippingPlanes),E.push(x.numClipIntersection),E.push(x.depthPacking)}function T(E,x){o.disableAll(),x.supportsVertexTextures&&o.enable(0),x.instancing&&o.enable(1),x.instancingColor&&o.enable(2),x.instancingMorph&&o.enable(3),x.matcap&&o.enable(4),x.envMap&&o.enable(5),x.normalMapObjectSpace&&o.enable(6),x.normalMapTangentSpace&&o.enable(7),x.clearcoat&&o.enable(8),x.iridescence&&o.enable(9),x.alphaTest&&o.enable(10),x.vertexColors&&o.enable(11),x.vertexAlphas&&o.enable(12),x.vertexUv1s&&o.enable(13),x.vertexUv2s&&o.enable(14),x.vertexUv3s&&o.enable(15),x.vertexTangents&&o.enable(16),x.anisotropy&&o.enable(17),x.alphaHash&&o.enable(18),x.batching&&o.enable(19),x.dispersion&&o.enable(20),x.batchingColor&&o.enable(21),x.gradientMap&&o.enable(22),E.push(o.mask),o.disableAll(),x.fog&&o.enable(0),x.useFog&&o.enable(1),x.flatShading&&o.enable(2),x.logarithmicDepthBuffer&&o.enable(3),x.reversedDepthBuffer&&o.enable(4),x.skinning&&o.enable(5),x.morphTargets&&o.enable(6),x.morphNormals&&o.enable(7),x.morphColors&&o.enable(8),x.premultipliedAlpha&&o.enable(9),x.shadowMapEnabled&&o.enable(10),x.doubleSided&&o.enable(11),x.flipSided&&o.enable(12),x.useDepthPacking&&o.enable(13),x.dithering&&o.enable(14),x.transmission&&o.enable(15),x.sheen&&o.enable(16),x.opaque&&o.enable(17),x.pointsUvs&&o.enable(18),x.decodeVideoTexture&&o.enable(19),x.decodeVideoTextureEmissive&&o.enable(20),x.alphaToCoverage&&o.enable(21),E.push(o.mask)}function y(E){const x=_[E.type];let C;if(x){const D=En[x];C=Yh.clone(D.uniforms)}else C=E.uniforms;return C}function S(E,x){let C;for(let D=0,L=h.length;D<L;D++){const k=h[D];if(k.cacheKey===x){C=k,++C.usedTimes;break}}return C===void 0&&(C=new Fp(n,x,E,s),h.push(C)),C}function v(E){if(--E.usedTimes===0){const x=h.indexOf(E);h[x]=h[h.length-1],h.pop(),E.destroy()}}function A(E){c.remove(E)}function g(){c.dispose()}return{getParameters:u,getProgramCacheKey:p,getUniforms:y,acquireProgram:S,releaseProgram:v,releaseShaderCache:A,programs:h,dispose:g}}function Vp(){let n=new WeakMap;function e(a){return n.has(a)}function t(a){let o=n.get(a);return o===void 0&&(o={},n.set(a,o)),o}function i(a){n.delete(a)}function r(a,o,c){n.get(a)[o]=c}function s(){n=new WeakMap}return{has:e,get:t,remove:i,update:r,dispose:s}}function Gp(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.z!==e.z?n.z-e.z:n.id-e.id}function Cl(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function Pl(){const n=[];let e=0;const t=[],i=[],r=[];function s(){e=0,t.length=0,i.length=0,r.length=0}function a(f,m,d,_,M,u){let p=n[e];return p===void 0?(p={id:f.id,object:f,geometry:m,material:d,groupOrder:_,renderOrder:f.renderOrder,z:M,group:u},n[e]=p):(p.id=f.id,p.object=f,p.geometry=m,p.material=d,p.groupOrder=_,p.renderOrder=f.renderOrder,p.z=M,p.group=u),e++,p}function o(f,m,d,_,M,u){const p=a(f,m,d,_,M,u);d.transmission>0?i.push(p):d.transparent===!0?r.push(p):t.push(p)}function c(f,m,d,_,M,u){const p=a(f,m,d,_,M,u);d.transmission>0?i.unshift(p):d.transparent===!0?r.unshift(p):t.unshift(p)}function l(f,m){t.length>1&&t.sort(f||Gp),i.length>1&&i.sort(m||Cl),r.length>1&&r.sort(m||Cl)}function h(){for(let f=e,m=n.length;f<m;f++){const d=n[f];if(d.id===null)break;d.id=null,d.object=null,d.geometry=null,d.material=null,d.group=null}}return{opaque:t,transmissive:i,transparent:r,init:s,push:o,unshift:c,finish:h,sort:l}}function Hp(){let n=new WeakMap;function e(i,r){const s=n.get(i);let a;return s===void 0?(a=new Pl,n.set(i,[a])):r>=s.length?(a=new Pl,s.push(a)):a=s[r],a}function t(){n=new WeakMap}return{get:e,dispose:t}}function Wp(){const n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new B,color:new Ge};break;case"SpotLight":t={position:new B,direction:new B,color:new Ge,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new B,color:new Ge,distance:0,decay:0};break;case"HemisphereLight":t={direction:new B,skyColor:new Ge,groundColor:new Ge};break;case"RectAreaLight":t={color:new Ge,position:new B,halfWidth:new B,halfHeight:new B};break}return n[e.id]=t,t}}}function Xp(){const n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ne};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ne};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ne,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}let qp=0;function Yp(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function jp(n){const e=new Wp,t=Xp(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)i.probe.push(new B);const r=new B,s=new Mt,a=new Mt;function o(l){let h=0,f=0,m=0;for(let E=0;E<9;E++)i.probe[E].set(0,0,0);let d=0,_=0,M=0,u=0,p=0,R=0,T=0,y=0,S=0,v=0,A=0;l.sort(Yp);for(let E=0,x=l.length;E<x;E++){const C=l[E],D=C.color,L=C.intensity,k=C.distance,H=C.shadow&&C.shadow.map?C.shadow.map.texture:null;if(C.isAmbientLight)h+=D.r*L,f+=D.g*L,m+=D.b*L;else if(C.isLightProbe){for(let F=0;F<9;F++)i.probe[F].addScaledVector(C.sh.coefficients[F],L);A++}else if(C.isDirectionalLight){const F=e.get(C);if(F.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){const Q=C.shadow,O=t.get(C);O.shadowIntensity=Q.intensity,O.shadowBias=Q.bias,O.shadowNormalBias=Q.normalBias,O.shadowRadius=Q.radius,O.shadowMapSize=Q.mapSize,i.directionalShadow[d]=O,i.directionalShadowMap[d]=H,i.directionalShadowMatrix[d]=C.shadow.matrix,R++}i.directional[d]=F,d++}else if(C.isSpotLight){const F=e.get(C);F.position.setFromMatrixPosition(C.matrixWorld),F.color.copy(D).multiplyScalar(L),F.distance=k,F.coneCos=Math.cos(C.angle),F.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),F.decay=C.decay,i.spot[M]=F;const Q=C.shadow;if(C.map&&(i.spotLightMap[S]=C.map,S++,Q.updateMatrices(C),C.castShadow&&v++),i.spotLightMatrix[M]=Q.matrix,C.castShadow){const O=t.get(C);O.shadowIntensity=Q.intensity,O.shadowBias=Q.bias,O.shadowNormalBias=Q.normalBias,O.shadowRadius=Q.radius,O.shadowMapSize=Q.mapSize,i.spotShadow[M]=O,i.spotShadowMap[M]=H,y++}M++}else if(C.isRectAreaLight){const F=e.get(C);F.color.copy(D).multiplyScalar(L),F.halfWidth.set(C.width*.5,0,0),F.halfHeight.set(0,C.height*.5,0),i.rectArea[u]=F,u++}else if(C.isPointLight){const F=e.get(C);if(F.color.copy(C.color).multiplyScalar(C.intensity),F.distance=C.distance,F.decay=C.decay,C.castShadow){const Q=C.shadow,O=t.get(C);O.shadowIntensity=Q.intensity,O.shadowBias=Q.bias,O.shadowNormalBias=Q.normalBias,O.shadowRadius=Q.radius,O.shadowMapSize=Q.mapSize,O.shadowCameraNear=Q.camera.near,O.shadowCameraFar=Q.camera.far,i.pointShadow[_]=O,i.pointShadowMap[_]=H,i.pointShadowMatrix[_]=C.shadow.matrix,T++}i.point[_]=F,_++}else if(C.isHemisphereLight){const F=e.get(C);F.skyColor.copy(C.color).multiplyScalar(L),F.groundColor.copy(C.groundColor).multiplyScalar(L),i.hemi[p]=F,p++}}u>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=ge.LTC_FLOAT_1,i.rectAreaLTC2=ge.LTC_FLOAT_2):(i.rectAreaLTC1=ge.LTC_HALF_1,i.rectAreaLTC2=ge.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=f,i.ambient[2]=m;const g=i.hash;(g.directionalLength!==d||g.pointLength!==_||g.spotLength!==M||g.rectAreaLength!==u||g.hemiLength!==p||g.numDirectionalShadows!==R||g.numPointShadows!==T||g.numSpotShadows!==y||g.numSpotMaps!==S||g.numLightProbes!==A)&&(i.directional.length=d,i.spot.length=M,i.rectArea.length=u,i.point.length=_,i.hemi.length=p,i.directionalShadow.length=R,i.directionalShadowMap.length=R,i.pointShadow.length=T,i.pointShadowMap.length=T,i.spotShadow.length=y,i.spotShadowMap.length=y,i.directionalShadowMatrix.length=R,i.pointShadowMatrix.length=T,i.spotLightMatrix.length=y+S-v,i.spotLightMap.length=S,i.numSpotLightShadowsWithMaps=v,i.numLightProbes=A,g.directionalLength=d,g.pointLength=_,g.spotLength=M,g.rectAreaLength=u,g.hemiLength=p,g.numDirectionalShadows=R,g.numPointShadows=T,g.numSpotShadows=y,g.numSpotMaps=S,g.numLightProbes=A,i.version=qp++)}function c(l,h){let f=0,m=0,d=0,_=0,M=0;const u=h.matrixWorldInverse;for(let p=0,R=l.length;p<R;p++){const T=l[p];if(T.isDirectionalLight){const y=i.directional[f];y.direction.setFromMatrixPosition(T.matrixWorld),r.setFromMatrixPosition(T.target.matrixWorld),y.direction.sub(r),y.direction.transformDirection(u),f++}else if(T.isSpotLight){const y=i.spot[d];y.position.setFromMatrixPosition(T.matrixWorld),y.position.applyMatrix4(u),y.direction.setFromMatrixPosition(T.matrixWorld),r.setFromMatrixPosition(T.target.matrixWorld),y.direction.sub(r),y.direction.transformDirection(u),d++}else if(T.isRectAreaLight){const y=i.rectArea[_];y.position.setFromMatrixPosition(T.matrixWorld),y.position.applyMatrix4(u),a.identity(),s.copy(T.matrixWorld),s.premultiply(u),a.extractRotation(s),y.halfWidth.set(T.width*.5,0,0),y.halfHeight.set(0,T.height*.5,0),y.halfWidth.applyMatrix4(a),y.halfHeight.applyMatrix4(a),_++}else if(T.isPointLight){const y=i.point[m];y.position.setFromMatrixPosition(T.matrixWorld),y.position.applyMatrix4(u),m++}else if(T.isHemisphereLight){const y=i.hemi[M];y.direction.setFromMatrixPosition(T.matrixWorld),y.direction.transformDirection(u),M++}}}return{setup:o,setupView:c,state:i}}function Ll(n){const e=new jp(n),t=[],i=[];function r(h){l.camera=h,t.length=0,i.length=0}function s(h){t.push(h)}function a(h){i.push(h)}function o(){e.setup(t)}function c(h){e.setupView(t,h)}const l={lightsArray:t,shadowsArray:i,camera:null,lights:e,transmissionRenderTarget:{}};return{init:r,state:l,setupLights:o,setupLightsView:c,pushLight:s,pushShadow:a}}function $p(n){let e=new WeakMap;function t(r,s=0){const a=e.get(r);let o;return a===void 0?(o=new Ll(n),e.set(r,[o])):s>=a.length?(o=new Ll(n),a.push(o)):o=a[s],o}function i(){e=new WeakMap}return{get:t,dispose:i}}const Kp=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Jp=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function Zp(n,e,t){let i=new Mo;const r=new Ne,s=new Ne,a=new Rt,o=new Mc({depthPacking:rc}),c=new bf,l={},h=t.maxTextureSize,f={[hi]:en,[en]:hi,[xn]:xn},m=new Pn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ne},radius:{value:4}},vertexShader:Kp,fragmentShader:Jp}),d=m.clone();d.defines.HORIZONTAL_PASS=1;const _=new cn;_.setAttribute("position",new tn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const M=new bt(_,m),u=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Yl;let p=this.type;this.render=function(v,A,g){if(u.enabled===!1||u.autoUpdate===!1&&u.needsUpdate===!1||v.length===0)return;const E=n.getRenderTarget(),x=n.getActiveCubeFace(),C=n.getActiveMipmapLevel(),D=n.state;D.setBlending(Wn),D.buffers.depth.getReversed()===!0?D.buffers.color.setClear(0,0,0,0):D.buffers.color.setClear(1,1,1,1),D.buffers.depth.setTest(!0),D.setScissorTest(!1);const L=p!==kn&&this.type===kn,k=p===kn&&this.type!==kn;for(let H=0,F=v.length;H<F;H++){const Q=v[H],O=Q.shadow;if(O===void 0){qe("WebGLShadowMap:",Q,"has no shadow.");continue}if(O.autoUpdate===!1&&O.needsUpdate===!1)continue;r.copy(O.mapSize);const ee=O.getFrameExtents();if(r.multiply(ee),s.copy(O.mapSize),(r.x>h||r.y>h)&&(r.x>h&&(s.x=Math.floor(h/ee.x),r.x=s.x*ee.x,O.mapSize.x=s.x),r.y>h&&(s.y=Math.floor(h/ee.y),r.y=s.y*ee.y,O.mapSize.y=s.y)),O.map===null||L===!0||k===!0){const be=this.type!==kn?{minFilter:ln,magFilter:ln}:{};O.map!==null&&O.map.dispose(),O.map=new Ci(r.x,r.y,be),O.map.texture.name=Q.name+".shadowMap",O.camera.updateProjectionMatrix()}n.setRenderTarget(O.map),n.clear();const re=O.getViewportCount();for(let be=0;be<re;be++){const ze=O.getViewport(be);a.set(s.x*ze.x,s.y*ze.y,s.x*ze.z,s.y*ze.w),D.viewport(a),O.updateMatrices(Q,be),i=O.getFrustum(),y(A,g,O.camera,Q,this.type)}O.isPointLightShadow!==!0&&this.type===kn&&R(O,g),O.needsUpdate=!1}p=this.type,u.needsUpdate=!1,n.setRenderTarget(E,x,C)};function R(v,A){const g=e.update(M);m.defines.VSM_SAMPLES!==v.blurSamples&&(m.defines.VSM_SAMPLES=v.blurSamples,d.defines.VSM_SAMPLES=v.blurSamples,m.needsUpdate=!0,d.needsUpdate=!0),v.mapPass===null&&(v.mapPass=new Ci(r.x,r.y)),m.uniforms.shadow_pass.value=v.map.texture,m.uniforms.resolution.value=v.mapSize,m.uniforms.radius.value=v.radius,n.setRenderTarget(v.mapPass),n.clear(),n.renderBufferDirect(A,null,g,m,M,null),d.uniforms.shadow_pass.value=v.mapPass.texture,d.uniforms.resolution.value=v.mapSize,d.uniforms.radius.value=v.radius,n.setRenderTarget(v.map),n.clear(),n.renderBufferDirect(A,null,g,d,M,null)}function T(v,A,g,E){let x=null;const C=g.isPointLight===!0?v.customDistanceMaterial:v.customDepthMaterial;if(C!==void 0)x=C;else if(x=g.isPointLight===!0?c:o,n.localClippingEnabled&&A.clipShadows===!0&&Array.isArray(A.clippingPlanes)&&A.clippingPlanes.length!==0||A.displacementMap&&A.displacementScale!==0||A.alphaMap&&A.alphaTest>0||A.map&&A.alphaTest>0||A.alphaToCoverage===!0){const D=x.uuid,L=A.uuid;let k=l[D];k===void 0&&(k={},l[D]=k);let H=k[L];H===void 0&&(H=x.clone(),k[L]=H,A.addEventListener("dispose",S)),x=H}if(x.visible=A.visible,x.wireframe=A.wireframe,E===kn?x.side=A.shadowSide!==null?A.shadowSide:A.side:x.side=A.shadowSide!==null?A.shadowSide:f[A.side],x.alphaMap=A.alphaMap,x.alphaTest=A.alphaToCoverage===!0?.5:A.alphaTest,x.map=A.map,x.clipShadows=A.clipShadows,x.clippingPlanes=A.clippingPlanes,x.clipIntersection=A.clipIntersection,x.displacementMap=A.displacementMap,x.displacementScale=A.displacementScale,x.displacementBias=A.displacementBias,x.wireframeLinewidth=A.wireframeLinewidth,x.linewidth=A.linewidth,g.isPointLight===!0&&x.isMeshDistanceMaterial===!0){const D=n.properties.get(x);D.light=g}return x}function y(v,A,g,E,x){if(v.visible===!1)return;if(v.layers.test(A.layers)&&(v.isMesh||v.isLine||v.isPoints)&&(v.castShadow||v.receiveShadow&&x===kn)&&(!v.frustumCulled||i.intersectsObject(v))){v.modelViewMatrix.multiplyMatrices(g.matrixWorldInverse,v.matrixWorld);const L=e.update(v),k=v.material;if(Array.isArray(k)){const H=L.groups;for(let F=0,Q=H.length;F<Q;F++){const O=H[F],ee=k[O.materialIndex];if(ee&&ee.visible){const re=T(v,ee,E,x);v.onBeforeShadow(n,v,A,g,L,re,O),n.renderBufferDirect(g,null,L,re,v,O),v.onAfterShadow(n,v,A,g,L,re,O)}}}else if(k.visible){const H=T(v,k,E,x);v.onBeforeShadow(n,v,A,g,L,H,null),n.renderBufferDirect(g,null,L,H,v,null),v.onAfterShadow(n,v,A,g,L,H,null)}}const D=v.children;for(let L=0,k=D.length;L<k;L++)y(D[L],A,g,E,x)}function S(v){v.target.removeEventListener("dispose",S);for(const g in l){const E=l[g],x=v.target.uuid;x in E&&(E[x].dispose(),delete E[x])}}}const Qp={[ma]:ga,[_a]:ba,[va]:Ma,[ji]:xa,[ga]:ma,[ba]:_a,[Ma]:va,[xa]:ji};function em(n,e){function t(){let I=!1;const N=new Rt;let W=null;const Z=new Rt(0,0,0,0);return{setMask:function(q){W!==q&&!I&&(n.colorMask(q,q,q,q),W=q)},setLocked:function(q){I=q},setClear:function(q,j,he,ue,Le){Le===!0&&(q*=ue,j*=ue,he*=ue),N.set(q,j,he,ue),Z.equals(N)===!1&&(n.clearColor(q,j,he,ue),Z.copy(N))},reset:function(){I=!1,W=null,Z.set(-1,0,0,0)}}}function i(){let I=!1,N=!1,W=null,Z=null,q=null;return{setReversed:function(j){if(N!==j){const he=e.get("EXT_clip_control");j?he.clipControlEXT(he.LOWER_LEFT_EXT,he.ZERO_TO_ONE_EXT):he.clipControlEXT(he.LOWER_LEFT_EXT,he.NEGATIVE_ONE_TO_ONE_EXT),N=j;const ue=q;q=null,this.setClear(ue)}},getReversed:function(){return N},setTest:function(j){j?se(n.DEPTH_TEST):_e(n.DEPTH_TEST)},setMask:function(j){W!==j&&!I&&(n.depthMask(j),W=j)},setFunc:function(j){if(N&&(j=Qp[j]),Z!==j){switch(j){case ma:n.depthFunc(n.NEVER);break;case ga:n.depthFunc(n.ALWAYS);break;case _a:n.depthFunc(n.LESS);break;case ji:n.depthFunc(n.LEQUAL);break;case va:n.depthFunc(n.EQUAL);break;case xa:n.depthFunc(n.GEQUAL);break;case ba:n.depthFunc(n.GREATER);break;case Ma:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}Z=j}},setLocked:function(j){I=j},setClear:function(j){q!==j&&(N&&(j=1-j),n.clearDepth(j),q=j)},reset:function(){I=!1,W=null,Z=null,q=null,N=!1}}}function r(){let I=!1,N=null,W=null,Z=null,q=null,j=null,he=null,ue=null,Le=null;return{setTest:function(Pe){I||(Pe?se(n.STENCIL_TEST):_e(n.STENCIL_TEST))},setMask:function(Pe){N!==Pe&&!I&&(n.stencilMask(Pe),N=Pe)},setFunc:function(Pe,nt,ct){(W!==Pe||Z!==nt||q!==ct)&&(n.stencilFunc(Pe,nt,ct),W=Pe,Z=nt,q=ct)},setOp:function(Pe,nt,ct){(j!==Pe||he!==nt||ue!==ct)&&(n.stencilOp(Pe,nt,ct),j=Pe,he=nt,ue=ct)},setLocked:function(Pe){I=Pe},setClear:function(Pe){Le!==Pe&&(n.clearStencil(Pe),Le=Pe)},reset:function(){I=!1,N=null,W=null,Z=null,q=null,j=null,he=null,ue=null,Le=null}}}const s=new t,a=new i,o=new r,c=new WeakMap,l=new WeakMap;let h={},f={},m=new WeakMap,d=[],_=null,M=!1,u=null,p=null,R=null,T=null,y=null,S=null,v=null,A=new Ge(0,0,0),g=0,E=!1,x=null,C=null,D=null,L=null,k=null;const H=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let F=!1,Q=0;const O=n.getParameter(n.VERSION);O.indexOf("WebGL")!==-1?(Q=parseFloat(/^WebGL (\d)/.exec(O)[1]),F=Q>=1):O.indexOf("OpenGL ES")!==-1&&(Q=parseFloat(/^OpenGL ES (\d)/.exec(O)[1]),F=Q>=2);let ee=null,re={};const be=n.getParameter(n.SCISSOR_BOX),ze=n.getParameter(n.VIEWPORT),Je=new Rt().fromArray(be),st=new Rt().fromArray(ze);function lt(I,N,W,Z){const q=new Uint8Array(4),j=n.createTexture();n.bindTexture(I,j),n.texParameteri(I,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(I,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let he=0;he<W;he++)I===n.TEXTURE_3D||I===n.TEXTURE_2D_ARRAY?n.texImage3D(N,0,n.RGBA,1,1,Z,0,n.RGBA,n.UNSIGNED_BYTE,q):n.texImage2D(N+he,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,q);return j}const ne={};ne[n.TEXTURE_2D]=lt(n.TEXTURE_2D,n.TEXTURE_2D,1),ne[n.TEXTURE_CUBE_MAP]=lt(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),ne[n.TEXTURE_2D_ARRAY]=lt(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),ne[n.TEXTURE_3D]=lt(n.TEXTURE_3D,n.TEXTURE_3D,1,1),s.setClear(0,0,0,1),a.setClear(1),o.setClear(0),se(n.DEPTH_TEST),a.setFunc(ji),Ve(!1),We(Po),se(n.CULL_FACE),ft(Wn);function se(I){h[I]!==!0&&(n.enable(I),h[I]=!0)}function _e(I){h[I]!==!1&&(n.disable(I),h[I]=!1)}function Ie(I,N){return f[I]!==N?(n.bindFramebuffer(I,N),f[I]=N,I===n.DRAW_FRAMEBUFFER&&(f[n.FRAMEBUFFER]=N),I===n.FRAMEBUFFER&&(f[n.DRAW_FRAMEBUFFER]=N),!0):!1}function Re(I,N){let W=d,Z=!1;if(I){W=m.get(N),W===void 0&&(W=[],m.set(N,W));const q=I.textures;if(W.length!==q.length||W[0]!==n.COLOR_ATTACHMENT0){for(let j=0,he=q.length;j<he;j++)W[j]=n.COLOR_ATTACHMENT0+j;W.length=q.length,Z=!0}}else W[0]!==n.BACK&&(W[0]=n.BACK,Z=!0);Z&&n.drawBuffers(W)}function Ye(I){return _!==I?(n.useProgram(I),_=I,!0):!1}const ut={[Ei]:n.FUNC_ADD,[Xc]:n.FUNC_SUBTRACT,[qc]:n.FUNC_REVERSE_SUBTRACT};ut[Yc]=n.MIN,ut[jc]=n.MAX;const He={[$c]:n.ZERO,[da]:n.ONE,[Kc]:n.SRC_COLOR,[pa]:n.SRC_ALPHA,[nh]:n.SRC_ALPHA_SATURATE,[eh]:n.DST_COLOR,[Zc]:n.DST_ALPHA,[Jc]:n.ONE_MINUS_SRC_COLOR,[yr]:n.ONE_MINUS_SRC_ALPHA,[th]:n.ONE_MINUS_DST_COLOR,[Qc]:n.ONE_MINUS_DST_ALPHA,[ih]:n.CONSTANT_COLOR,[rh]:n.ONE_MINUS_CONSTANT_COLOR,[sh]:n.CONSTANT_ALPHA,[ah]:n.ONE_MINUS_CONSTANT_ALPHA};function ft(I,N,W,Z,q,j,he,ue,Le,Pe){if(I===Wn){M===!0&&(_e(n.BLEND),M=!1);return}if(M===!1&&(se(n.BLEND),M=!0),I!==$l){if(I!==u||Pe!==E){if((p!==Ei||y!==Ei)&&(n.blendEquation(n.FUNC_ADD),p=Ei,y=Ei),Pe)switch(I){case qi:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case xr:n.blendFunc(n.ONE,n.ONE);break;case Lo:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Do:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:wt("WebGLState: Invalid blending: ",I);break}else switch(I){case qi:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case xr:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case Lo:wt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Do:wt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:wt("WebGLState: Invalid blending: ",I);break}R=null,T=null,S=null,v=null,A.set(0,0,0),g=0,u=I,E=Pe}return}q=q||N,j=j||W,he=he||Z,(N!==p||q!==y)&&(n.blendEquationSeparate(ut[N],ut[q]),p=N,y=q),(W!==R||Z!==T||j!==S||he!==v)&&(n.blendFuncSeparate(He[W],He[Z],He[j],He[he]),R=W,T=Z,S=j,v=he),(ue.equals(A)===!1||Le!==g)&&(n.blendColor(ue.r,ue.g,ue.b,Le),A.copy(ue),g=Le),u=I,E=!1}function U(I,N){I.side===xn?_e(n.CULL_FACE):se(n.CULL_FACE);let W=I.side===en;N&&(W=!W),Ve(W),I.blending===qi&&I.transparent===!1?ft(Wn):ft(I.blending,I.blendEquation,I.blendSrc,I.blendDst,I.blendEquationAlpha,I.blendSrcAlpha,I.blendDstAlpha,I.blendColor,I.blendAlpha,I.premultipliedAlpha),a.setFunc(I.depthFunc),a.setTest(I.depthTest),a.setMask(I.depthWrite),s.setMask(I.colorWrite);const Z=I.stencilWrite;o.setTest(Z),Z&&(o.setMask(I.stencilWriteMask),o.setFunc(I.stencilFunc,I.stencilRef,I.stencilFuncMask),o.setOp(I.stencilFail,I.stencilZFail,I.stencilZPass)),ve(I.polygonOffset,I.polygonOffsetFactor,I.polygonOffsetUnits),I.alphaToCoverage===!0?se(n.SAMPLE_ALPHA_TO_COVERAGE):_e(n.SAMPLE_ALPHA_TO_COVERAGE)}function Ve(I){x!==I&&(I?n.frontFace(n.CW):n.frontFace(n.CCW),x=I)}function We(I){I!==Hc?(se(n.CULL_FACE),I!==C&&(I===Po?n.cullFace(n.BACK):I===Wc?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):_e(n.CULL_FACE),C=I}function tt(I){I!==D&&(F&&n.lineWidth(I),D=I)}function ve(I,N,W){I?(se(n.POLYGON_OFFSET_FILL),(L!==N||k!==W)&&(n.polygonOffset(N,W),L=N,k=W)):_e(n.POLYGON_OFFSET_FILL)}function dt(I){I?se(n.SCISSOR_TEST):_e(n.SCISSOR_TEST)}function Ce(I){I===void 0&&(I=n.TEXTURE0+H-1),ee!==I&&(n.activeTexture(I),ee=I)}function oe(I,N,W){W===void 0&&(ee===null?W=n.TEXTURE0+H-1:W=ee);let Z=re[W];Z===void 0&&(Z={type:void 0,texture:void 0},re[W]=Z),(Z.type!==I||Z.texture!==N)&&(ee!==W&&(n.activeTexture(W),ee=W),n.bindTexture(I,N||ne[I]),Z.type=I,Z.texture=N)}function P(){const I=re[ee];I!==void 0&&I.type!==void 0&&(n.bindTexture(I.type,null),I.type=void 0,I.texture=void 0)}function b(){try{n.compressedTexImage2D(...arguments)}catch(I){I("WebGLState:",I)}}function G(){try{n.compressedTexImage3D(...arguments)}catch(I){I("WebGLState:",I)}}function te(){try{n.texSubImage2D(...arguments)}catch(I){I("WebGLState:",I)}}function ae(){try{n.texSubImage3D(...arguments)}catch(I){I("WebGLState:",I)}}function Y(){try{n.compressedTexSubImage2D(...arguments)}catch(I){I("WebGLState:",I)}}function Te(){try{n.compressedTexSubImage3D(...arguments)}catch(I){I("WebGLState:",I)}}function de(){try{n.texStorage2D(...arguments)}catch(I){I("WebGLState:",I)}}function we(){try{n.texStorage3D(...arguments)}catch(I){I("WebGLState:",I)}}function Se(){try{n.texImage2D(...arguments)}catch(I){I("WebGLState:",I)}}function ie(){try{n.texImage3D(...arguments)}catch(I){I("WebGLState:",I)}}function K(I){Je.equals(I)===!1&&(n.scissor(I.x,I.y,I.z,I.w),Je.copy(I))}function fe(I){st.equals(I)===!1&&(n.viewport(I.x,I.y,I.z,I.w),st.copy(I))}function me(I,N){let W=l.get(N);W===void 0&&(W=new WeakMap,l.set(N,W));let Z=W.get(I);Z===void 0&&(Z=n.getUniformBlockIndex(N,I.name),W.set(I,Z))}function le(I,N){const Z=l.get(N).get(I);c.get(N)!==Z&&(n.uniformBlockBinding(N,Z,I.__bindingPointIndex),c.set(N,Z))}function Me(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),h={},ee=null,re={},f={},m=new WeakMap,d=[],_=null,M=!1,u=null,p=null,R=null,T=null,y=null,S=null,v=null,A=new Ge(0,0,0),g=0,E=!1,x=null,C=null,D=null,L=null,k=null,Je.set(0,0,n.canvas.width,n.canvas.height),st.set(0,0,n.canvas.width,n.canvas.height),s.reset(),a.reset(),o.reset()}return{buffers:{color:s,depth:a,stencil:o},enable:se,disable:_e,bindFramebuffer:Ie,drawBuffers:Re,useProgram:Ye,setBlending:ft,setMaterial:U,setFlipSided:Ve,setCullFace:We,setLineWidth:tt,setPolygonOffset:ve,setScissorTest:dt,activeTexture:Ce,bindTexture:oe,unbindTexture:P,compressedTexImage2D:b,compressedTexImage3D:G,texImage2D:Se,texImage3D:ie,updateUBOMapping:me,uniformBlockBinding:le,texStorage2D:de,texStorage3D:we,texSubImage2D:te,texSubImage3D:ae,compressedTexSubImage2D:Y,compressedTexSubImage3D:Te,scissor:K,viewport:fe,reset:Me}}function tm(n,e,t,i,r,s,a){const o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Ne,h=new WeakMap;let f;const m=new WeakMap;let d=!1;try{d=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function _(P,b){return d?new OffscreenCanvas(P,b):_s("canvas")}function M(P,b,G){let te=1;const ae=oe(P);if((ae.width>G||ae.height>G)&&(te=G/Math.max(ae.width,ae.height)),te<1)if(typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&P instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&P instanceof ImageBitmap||typeof VideoFrame<"u"&&P instanceof VideoFrame){const Y=Math.floor(te*ae.width),Te=Math.floor(te*ae.height);f===void 0&&(f=_(Y,Te));const de=b?_(Y,Te):f;return de.width=Y,de.height=Te,de.getContext("2d").drawImage(P,0,0,Y,Te),qe("WebGLRenderer: Texture has been resized from ("+ae.width+"x"+ae.height+") to ("+Y+"x"+Te+")."),de}else return"data"in P&&qe("WebGLRenderer: Image in DataTexture is too big ("+ae.width+"x"+ae.height+")."),P;return P}function u(P){return P.generateMipmaps}function p(P){n.generateMipmap(P)}function R(P){return P.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:P.isWebGL3DRenderTarget?n.TEXTURE_3D:P.isWebGLArrayRenderTarget||P.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function T(P,b,G,te,ae=!1){if(P!==null){if(n[P]!==void 0)return n[P];qe("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+P+"'")}let Y=b;if(b===n.RED&&(G===n.FLOAT&&(Y=n.R32F),G===n.HALF_FLOAT&&(Y=n.R16F),G===n.UNSIGNED_BYTE&&(Y=n.R8)),b===n.RED_INTEGER&&(G===n.UNSIGNED_BYTE&&(Y=n.R8UI),G===n.UNSIGNED_SHORT&&(Y=n.R16UI),G===n.UNSIGNED_INT&&(Y=n.R32UI),G===n.BYTE&&(Y=n.R8I),G===n.SHORT&&(Y=n.R16I),G===n.INT&&(Y=n.R32I)),b===n.RG&&(G===n.FLOAT&&(Y=n.RG32F),G===n.HALF_FLOAT&&(Y=n.RG16F),G===n.UNSIGNED_BYTE&&(Y=n.RG8)),b===n.RG_INTEGER&&(G===n.UNSIGNED_BYTE&&(Y=n.RG8UI),G===n.UNSIGNED_SHORT&&(Y=n.RG16UI),G===n.UNSIGNED_INT&&(Y=n.RG32UI),G===n.BYTE&&(Y=n.RG8I),G===n.SHORT&&(Y=n.RG16I),G===n.INT&&(Y=n.RG32I)),b===n.RGB_INTEGER&&(G===n.UNSIGNED_BYTE&&(Y=n.RGB8UI),G===n.UNSIGNED_SHORT&&(Y=n.RGB16UI),G===n.UNSIGNED_INT&&(Y=n.RGB32UI),G===n.BYTE&&(Y=n.RGB8I),G===n.SHORT&&(Y=n.RGB16I),G===n.INT&&(Y=n.RGB32I)),b===n.RGBA_INTEGER&&(G===n.UNSIGNED_BYTE&&(Y=n.RGBA8UI),G===n.UNSIGNED_SHORT&&(Y=n.RGBA16UI),G===n.UNSIGNED_INT&&(Y=n.RGBA32UI),G===n.BYTE&&(Y=n.RGBA8I),G===n.SHORT&&(Y=n.RGBA16I),G===n.INT&&(Y=n.RGBA32I)),b===n.RGB&&(G===n.UNSIGNED_INT_5_9_9_9_REV&&(Y=n.RGB9_E5),G===n.UNSIGNED_INT_10F_11F_11F_REV&&(Y=n.R11F_G11F_B10F)),b===n.RGBA){const Te=ae?ms:ot.getTransfer(te);G===n.FLOAT&&(Y=n.RGBA32F),G===n.HALF_FLOAT&&(Y=n.RGBA16F),G===n.UNSIGNED_BYTE&&(Y=Te===gt?n.SRGB8_ALPHA8:n.RGBA8),G===n.UNSIGNED_SHORT_4_4_4_4&&(Y=n.RGBA4),G===n.UNSIGNED_SHORT_5_5_5_1&&(Y=n.RGB5_A1)}return(Y===n.R16F||Y===n.R32F||Y===n.RG16F||Y===n.RG32F||Y===n.RGBA16F||Y===n.RGBA32F)&&e.get("EXT_color_buffer_float"),Y}function y(P,b){let G;return P?b===null||b===Ri||b===Ar?G=n.DEPTH24_STENCIL8:b===Hn?G=n.DEPTH32F_STENCIL8:b===Er&&(G=n.DEPTH24_STENCIL8,qe("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):b===null||b===Ri||b===Ar?G=n.DEPTH_COMPONENT24:b===Hn?G=n.DEPTH_COMPONENT32F:b===Er&&(G=n.DEPTH_COMPONENT16),G}function S(P,b){return u(P)===!0||P.isFramebufferTexture&&P.minFilter!==ln&&P.minFilter!==mn?Math.log2(Math.max(b.width,b.height))+1:P.mipmaps!==void 0&&P.mipmaps.length>0?P.mipmaps.length:P.isCompressedTexture&&Array.isArray(P.image)?b.mipmaps.length:1}function v(P){const b=P.target;b.removeEventListener("dispose",v),g(b),b.isVideoTexture&&h.delete(b)}function A(P){const b=P.target;b.removeEventListener("dispose",A),x(b)}function g(P){const b=i.get(P);if(b.__webglInit===void 0)return;const G=P.source,te=m.get(G);if(te){const ae=te[b.__cacheKey];ae.usedTimes--,ae.usedTimes===0&&E(P),Object.keys(te).length===0&&m.delete(G)}i.remove(P)}function E(P){const b=i.get(P);n.deleteTexture(b.__webglTexture);const G=P.source,te=m.get(G);delete te[b.__cacheKey],a.memory.textures--}function x(P){const b=i.get(P);if(P.depthTexture&&(P.depthTexture.dispose(),i.remove(P.depthTexture)),P.isWebGLCubeRenderTarget)for(let te=0;te<6;te++){if(Array.isArray(b.__webglFramebuffer[te]))for(let ae=0;ae<b.__webglFramebuffer[te].length;ae++)n.deleteFramebuffer(b.__webglFramebuffer[te][ae]);else n.deleteFramebuffer(b.__webglFramebuffer[te]);b.__webglDepthbuffer&&n.deleteRenderbuffer(b.__webglDepthbuffer[te])}else{if(Array.isArray(b.__webglFramebuffer))for(let te=0;te<b.__webglFramebuffer.length;te++)n.deleteFramebuffer(b.__webglFramebuffer[te]);else n.deleteFramebuffer(b.__webglFramebuffer);if(b.__webglDepthbuffer&&n.deleteRenderbuffer(b.__webglDepthbuffer),b.__webglMultisampledFramebuffer&&n.deleteFramebuffer(b.__webglMultisampledFramebuffer),b.__webglColorRenderbuffer)for(let te=0;te<b.__webglColorRenderbuffer.length;te++)b.__webglColorRenderbuffer[te]&&n.deleteRenderbuffer(b.__webglColorRenderbuffer[te]);b.__webglDepthRenderbuffer&&n.deleteRenderbuffer(b.__webglDepthRenderbuffer)}const G=P.textures;for(let te=0,ae=G.length;te<ae;te++){const Y=i.get(G[te]);Y.__webglTexture&&(n.deleteTexture(Y.__webglTexture),a.memory.textures--),i.remove(G[te])}i.remove(P)}let C=0;function D(){C=0}function L(){const P=C;return P>=r.maxTextures&&qe("WebGLTextures: Trying to use "+P+" texture units while this GPU supports only "+r.maxTextures),C+=1,P}function k(P){const b=[];return b.push(P.wrapS),b.push(P.wrapT),b.push(P.wrapR||0),b.push(P.magFilter),b.push(P.minFilter),b.push(P.anisotropy),b.push(P.internalFormat),b.push(P.format),b.push(P.type),b.push(P.generateMipmaps),b.push(P.premultiplyAlpha),b.push(P.flipY),b.push(P.unpackAlignment),b.push(P.colorSpace),b.join()}function H(P,b){const G=i.get(P);if(P.isVideoTexture&&dt(P),P.isRenderTargetTexture===!1&&P.isExternalTexture!==!0&&P.version>0&&G.__version!==P.version){const te=P.image;if(te===null)qe("WebGLRenderer: Texture marked for update but no image data found.");else if(te.complete===!1)qe("WebGLRenderer: Texture marked for update but image is incomplete");else{ne(G,P,b);return}}else P.isExternalTexture&&(G.__webglTexture=P.sourceTexture?P.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,G.__webglTexture,n.TEXTURE0+b)}function F(P,b){const G=i.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&G.__version!==P.version){ne(G,P,b);return}else P.isExternalTexture&&(G.__webglTexture=P.sourceTexture?P.sourceTexture:null);t.bindTexture(n.TEXTURE_2D_ARRAY,G.__webglTexture,n.TEXTURE0+b)}function Q(P,b){const G=i.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&G.__version!==P.version){ne(G,P,b);return}t.bindTexture(n.TEXTURE_3D,G.__webglTexture,n.TEXTURE0+b)}function O(P,b){const G=i.get(P);if(P.version>0&&G.__version!==P.version){se(G,P,b);return}t.bindTexture(n.TEXTURE_CUBE_MAP,G.__webglTexture,n.TEXTURE0+b)}const ee={[Tr]:n.REPEAT,[Gn]:n.CLAMP_TO_EDGE,[Ta]:n.MIRRORED_REPEAT},re={[ln]:n.NEAREST,[gh]:n.NEAREST_MIPMAP_NEAREST,[Lr]:n.NEAREST_MIPMAP_LINEAR,[mn]:n.LINEAR,[ws]:n.LINEAR_MIPMAP_NEAREST,[wi]:n.LINEAR_MIPMAP_LINEAR},be={[xh]:n.NEVER,[Eh]:n.ALWAYS,[bh]:n.LESS,[ac]:n.LEQUAL,[Mh]:n.EQUAL,[Th]:n.GEQUAL,[Sh]:n.GREATER,[yh]:n.NOTEQUAL};function ze(P,b){if(b.type===Hn&&e.has("OES_texture_float_linear")===!1&&(b.magFilter===mn||b.magFilter===ws||b.magFilter===Lr||b.magFilter===wi||b.minFilter===mn||b.minFilter===ws||b.minFilter===Lr||b.minFilter===wi)&&qe("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(P,n.TEXTURE_WRAP_S,ee[b.wrapS]),n.texParameteri(P,n.TEXTURE_WRAP_T,ee[b.wrapT]),(P===n.TEXTURE_3D||P===n.TEXTURE_2D_ARRAY)&&n.texParameteri(P,n.TEXTURE_WRAP_R,ee[b.wrapR]),n.texParameteri(P,n.TEXTURE_MAG_FILTER,re[b.magFilter]),n.texParameteri(P,n.TEXTURE_MIN_FILTER,re[b.minFilter]),b.compareFunction&&(n.texParameteri(P,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(P,n.TEXTURE_COMPARE_FUNC,be[b.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(b.magFilter===ln||b.minFilter!==Lr&&b.minFilter!==wi||b.type===Hn&&e.has("OES_texture_float_linear")===!1)return;if(b.anisotropy>1||i.get(b).__currentAnisotropy){const G=e.get("EXT_texture_filter_anisotropic");n.texParameterf(P,G.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(b.anisotropy,r.getMaxAnisotropy())),i.get(b).__currentAnisotropy=b.anisotropy}}}function Je(P,b){let G=!1;P.__webglInit===void 0&&(P.__webglInit=!0,b.addEventListener("dispose",v));const te=b.source;let ae=m.get(te);ae===void 0&&(ae={},m.set(te,ae));const Y=k(b);if(Y!==P.__cacheKey){ae[Y]===void 0&&(ae[Y]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,G=!0),ae[Y].usedTimes++;const Te=ae[P.__cacheKey];Te!==void 0&&(ae[P.__cacheKey].usedTimes--,Te.usedTimes===0&&E(b)),P.__cacheKey=Y,P.__webglTexture=ae[Y].texture}return G}function st(P,b,G){return Math.floor(Math.floor(P/G)/b)}function lt(P,b,G,te){const Y=P.updateRanges;if(Y.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,b.width,b.height,G,te,b.data);else{Y.sort((ie,K)=>ie.start-K.start);let Te=0;for(let ie=1;ie<Y.length;ie++){const K=Y[Te],fe=Y[ie],me=K.start+K.count,le=st(fe.start,b.width,4),Me=st(K.start,b.width,4);fe.start<=me+1&&le===Me&&st(fe.start+fe.count-1,b.width,4)===le?K.count=Math.max(K.count,fe.start+fe.count-K.start):(++Te,Y[Te]=fe)}Y.length=Te+1;const de=n.getParameter(n.UNPACK_ROW_LENGTH),we=n.getParameter(n.UNPACK_SKIP_PIXELS),Se=n.getParameter(n.UNPACK_SKIP_ROWS);n.pixelStorei(n.UNPACK_ROW_LENGTH,b.width);for(let ie=0,K=Y.length;ie<K;ie++){const fe=Y[ie],me=Math.floor(fe.start/4),le=Math.ceil(fe.count/4),Me=me%b.width,I=Math.floor(me/b.width),N=le,W=1;n.pixelStorei(n.UNPACK_SKIP_PIXELS,Me),n.pixelStorei(n.UNPACK_SKIP_ROWS,I),t.texSubImage2D(n.TEXTURE_2D,0,Me,I,N,W,G,te,b.data)}P.clearUpdateRanges(),n.pixelStorei(n.UNPACK_ROW_LENGTH,de),n.pixelStorei(n.UNPACK_SKIP_PIXELS,we),n.pixelStorei(n.UNPACK_SKIP_ROWS,Se)}}function ne(P,b,G){let te=n.TEXTURE_2D;(b.isDataArrayTexture||b.isCompressedArrayTexture)&&(te=n.TEXTURE_2D_ARRAY),b.isData3DTexture&&(te=n.TEXTURE_3D);const ae=Je(P,b),Y=b.source;t.bindTexture(te,P.__webglTexture,n.TEXTURE0+G);const Te=i.get(Y);if(Y.version!==Te.__version||ae===!0){t.activeTexture(n.TEXTURE0+G);const de=ot.getPrimaries(ot.workingColorSpace),we=b.colorSpace===si?null:ot.getPrimaries(b.colorSpace),Se=b.colorSpace===si||de===we?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,b.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,b.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Se);let ie=M(b.image,!1,r.maxTextureSize);ie=Ce(b,ie);const K=s.convert(b.format,b.colorSpace),fe=s.convert(b.type);let me=T(b.internalFormat,K,fe,b.colorSpace,b.isVideoTexture);ze(te,b);let le;const Me=b.mipmaps,I=b.isVideoTexture!==!0,N=Te.__version===void 0||ae===!0,W=Y.dataReady,Z=S(b,ie);if(b.isDepthTexture)me=y(b.format===Rr,b.type),N&&(I?t.texStorage2D(n.TEXTURE_2D,1,me,ie.width,ie.height):t.texImage2D(n.TEXTURE_2D,0,me,ie.width,ie.height,0,K,fe,null));else if(b.isDataTexture)if(Me.length>0){I&&N&&t.texStorage2D(n.TEXTURE_2D,Z,me,Me[0].width,Me[0].height);for(let q=0,j=Me.length;q<j;q++)le=Me[q],I?W&&t.texSubImage2D(n.TEXTURE_2D,q,0,0,le.width,le.height,K,fe,le.data):t.texImage2D(n.TEXTURE_2D,q,me,le.width,le.height,0,K,fe,le.data);b.generateMipmaps=!1}else I?(N&&t.texStorage2D(n.TEXTURE_2D,Z,me,ie.width,ie.height),W&&lt(b,ie,K,fe)):t.texImage2D(n.TEXTURE_2D,0,me,ie.width,ie.height,0,K,fe,ie.data);else if(b.isCompressedTexture)if(b.isCompressedArrayTexture){I&&N&&t.texStorage3D(n.TEXTURE_2D_ARRAY,Z,me,Me[0].width,Me[0].height,ie.depth);for(let q=0,j=Me.length;q<j;q++)if(le=Me[q],b.format!==Mn)if(K!==null)if(I){if(W)if(b.layerUpdates.size>0){const he=ll(le.width,le.height,b.format,b.type);for(const ue of b.layerUpdates){const Le=le.data.subarray(ue*he/le.data.BYTES_PER_ELEMENT,(ue+1)*he/le.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,q,0,0,ue,le.width,le.height,1,K,Le)}b.clearLayerUpdates()}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,q,0,0,0,le.width,le.height,ie.depth,K,le.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,q,me,le.width,le.height,ie.depth,0,le.data,0,0);else qe("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else I?W&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,q,0,0,0,le.width,le.height,ie.depth,K,fe,le.data):t.texImage3D(n.TEXTURE_2D_ARRAY,q,me,le.width,le.height,ie.depth,0,K,fe,le.data)}else{I&&N&&t.texStorage2D(n.TEXTURE_2D,Z,me,Me[0].width,Me[0].height);for(let q=0,j=Me.length;q<j;q++)le=Me[q],b.format!==Mn?K!==null?I?W&&t.compressedTexSubImage2D(n.TEXTURE_2D,q,0,0,le.width,le.height,K,le.data):t.compressedTexImage2D(n.TEXTURE_2D,q,me,le.width,le.height,0,le.data):qe("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):I?W&&t.texSubImage2D(n.TEXTURE_2D,q,0,0,le.width,le.height,K,fe,le.data):t.texImage2D(n.TEXTURE_2D,q,me,le.width,le.height,0,K,fe,le.data)}else if(b.isDataArrayTexture)if(I){if(N&&t.texStorage3D(n.TEXTURE_2D_ARRAY,Z,me,ie.width,ie.height,ie.depth),W)if(b.layerUpdates.size>0){const q=ll(ie.width,ie.height,b.format,b.type);for(const j of b.layerUpdates){const he=ie.data.subarray(j*q/ie.data.BYTES_PER_ELEMENT,(j+1)*q/ie.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,j,ie.width,ie.height,1,K,fe,he)}b.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,ie.width,ie.height,ie.depth,K,fe,ie.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,me,ie.width,ie.height,ie.depth,0,K,fe,ie.data);else if(b.isData3DTexture)I?(N&&t.texStorage3D(n.TEXTURE_3D,Z,me,ie.width,ie.height,ie.depth),W&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,ie.width,ie.height,ie.depth,K,fe,ie.data)):t.texImage3D(n.TEXTURE_3D,0,me,ie.width,ie.height,ie.depth,0,K,fe,ie.data);else if(b.isFramebufferTexture){if(N)if(I)t.texStorage2D(n.TEXTURE_2D,Z,me,ie.width,ie.height);else{let q=ie.width,j=ie.height;for(let he=0;he<Z;he++)t.texImage2D(n.TEXTURE_2D,he,me,q,j,0,K,fe,null),q>>=1,j>>=1}}else if(Me.length>0){if(I&&N){const q=oe(Me[0]);t.texStorage2D(n.TEXTURE_2D,Z,me,q.width,q.height)}for(let q=0,j=Me.length;q<j;q++)le=Me[q],I?W&&t.texSubImage2D(n.TEXTURE_2D,q,0,0,K,fe,le):t.texImage2D(n.TEXTURE_2D,q,me,K,fe,le);b.generateMipmaps=!1}else if(I){if(N){const q=oe(ie);t.texStorage2D(n.TEXTURE_2D,Z,me,q.width,q.height)}W&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,K,fe,ie)}else t.texImage2D(n.TEXTURE_2D,0,me,K,fe,ie);u(b)&&p(te),Te.__version=Y.version,b.onUpdate&&b.onUpdate(b)}P.__version=b.version}function se(P,b,G){if(b.image.length!==6)return;const te=Je(P,b),ae=b.source;t.bindTexture(n.TEXTURE_CUBE_MAP,P.__webglTexture,n.TEXTURE0+G);const Y=i.get(ae);if(ae.version!==Y.__version||te===!0){t.activeTexture(n.TEXTURE0+G);const Te=ot.getPrimaries(ot.workingColorSpace),de=b.colorSpace===si?null:ot.getPrimaries(b.colorSpace),we=b.colorSpace===si||Te===de?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,b.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,b.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,we);const Se=b.isCompressedTexture||b.image[0].isCompressedTexture,ie=b.image[0]&&b.image[0].isDataTexture,K=[];for(let j=0;j<6;j++)!Se&&!ie?K[j]=M(b.image[j],!0,r.maxCubemapSize):K[j]=ie?b.image[j].image:b.image[j],K[j]=Ce(b,K[j]);const fe=K[0],me=s.convert(b.format,b.colorSpace),le=s.convert(b.type),Me=T(b.internalFormat,me,le,b.colorSpace),I=b.isVideoTexture!==!0,N=Y.__version===void 0||te===!0,W=ae.dataReady;let Z=S(b,fe);ze(n.TEXTURE_CUBE_MAP,b);let q;if(Se){I&&N&&t.texStorage2D(n.TEXTURE_CUBE_MAP,Z,Me,fe.width,fe.height);for(let j=0;j<6;j++){q=K[j].mipmaps;for(let he=0;he<q.length;he++){const ue=q[he];b.format!==Mn?me!==null?I?W&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,he,0,0,ue.width,ue.height,me,ue.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,he,Me,ue.width,ue.height,0,ue.data):qe("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):I?W&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,he,0,0,ue.width,ue.height,me,le,ue.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,he,Me,ue.width,ue.height,0,me,le,ue.data)}}}else{if(q=b.mipmaps,I&&N){q.length>0&&Z++;const j=oe(K[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,Z,Me,j.width,j.height)}for(let j=0;j<6;j++)if(ie){I?W&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,0,0,K[j].width,K[j].height,me,le,K[j].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,Me,K[j].width,K[j].height,0,me,le,K[j].data);for(let he=0;he<q.length;he++){const Le=q[he].image[j].image;I?W&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,he+1,0,0,Le.width,Le.height,me,le,Le.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,he+1,Me,Le.width,Le.height,0,me,le,Le.data)}}else{I?W&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,0,0,me,le,K[j]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,Me,me,le,K[j]);for(let he=0;he<q.length;he++){const ue=q[he];I?W&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,he+1,0,0,me,le,ue.image[j]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,he+1,Me,me,le,ue.image[j])}}}u(b)&&p(n.TEXTURE_CUBE_MAP),Y.__version=ae.version,b.onUpdate&&b.onUpdate(b)}P.__version=b.version}function _e(P,b,G,te,ae,Y){const Te=s.convert(G.format,G.colorSpace),de=s.convert(G.type),we=T(G.internalFormat,Te,de,G.colorSpace),Se=i.get(b),ie=i.get(G);if(ie.__renderTarget=b,!Se.__hasExternalTextures){const K=Math.max(1,b.width>>Y),fe=Math.max(1,b.height>>Y);ae===n.TEXTURE_3D||ae===n.TEXTURE_2D_ARRAY?t.texImage3D(ae,Y,we,K,fe,b.depth,0,Te,de,null):t.texImage2D(ae,Y,we,K,fe,0,Te,de,null)}t.bindFramebuffer(n.FRAMEBUFFER,P),ve(b)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,te,ae,ie.__webglTexture,0,tt(b)):(ae===n.TEXTURE_2D||ae>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&ae<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,te,ae,ie.__webglTexture,Y),t.bindFramebuffer(n.FRAMEBUFFER,null)}function Ie(P,b,G){if(n.bindRenderbuffer(n.RENDERBUFFER,P),b.depthBuffer){const te=b.depthTexture,ae=te&&te.isDepthTexture?te.type:null,Y=y(b.stencilBuffer,ae),Te=b.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,de=tt(b);ve(b)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,de,Y,b.width,b.height):G?n.renderbufferStorageMultisample(n.RENDERBUFFER,de,Y,b.width,b.height):n.renderbufferStorage(n.RENDERBUFFER,Y,b.width,b.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,Te,n.RENDERBUFFER,P)}else{const te=b.textures;for(let ae=0;ae<te.length;ae++){const Y=te[ae],Te=s.convert(Y.format,Y.colorSpace),de=s.convert(Y.type),we=T(Y.internalFormat,Te,de,Y.colorSpace),Se=tt(b);G&&ve(b)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,Se,we,b.width,b.height):ve(b)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Se,we,b.width,b.height):n.renderbufferStorage(n.RENDERBUFFER,we,b.width,b.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Re(P,b){if(b&&b.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(n.FRAMEBUFFER,P),!(b.depthTexture&&b.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const te=i.get(b.depthTexture);te.__renderTarget=b,(!te.__webglTexture||b.depthTexture.image.width!==b.width||b.depthTexture.image.height!==b.height)&&(b.depthTexture.image.width=b.width,b.depthTexture.image.height=b.height,b.depthTexture.needsUpdate=!0),H(b.depthTexture,0);const ae=te.__webglTexture,Y=tt(b);if(b.depthTexture.format===wr)ve(b)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,ae,0,Y):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,ae,0);else if(b.depthTexture.format===Rr)ve(b)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,ae,0,Y):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,ae,0);else throw new Error("Unknown depthTexture format")}function Ye(P){const b=i.get(P),G=P.isWebGLCubeRenderTarget===!0;if(b.__boundDepthTexture!==P.depthTexture){const te=P.depthTexture;if(b.__depthDisposeCallback&&b.__depthDisposeCallback(),te){const ae=()=>{delete b.__boundDepthTexture,delete b.__depthDisposeCallback,te.removeEventListener("dispose",ae)};te.addEventListener("dispose",ae),b.__depthDisposeCallback=ae}b.__boundDepthTexture=te}if(P.depthTexture&&!b.__autoAllocateDepthBuffer){if(G)throw new Error("target.depthTexture not supported in Cube render targets");const te=P.texture.mipmaps;te&&te.length>0?Re(b.__webglFramebuffer[0],P):Re(b.__webglFramebuffer,P)}else if(G){b.__webglDepthbuffer=[];for(let te=0;te<6;te++)if(t.bindFramebuffer(n.FRAMEBUFFER,b.__webglFramebuffer[te]),b.__webglDepthbuffer[te]===void 0)b.__webglDepthbuffer[te]=n.createRenderbuffer(),Ie(b.__webglDepthbuffer[te],P,!1);else{const ae=P.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Y=b.__webglDepthbuffer[te];n.bindRenderbuffer(n.RENDERBUFFER,Y),n.framebufferRenderbuffer(n.FRAMEBUFFER,ae,n.RENDERBUFFER,Y)}}else{const te=P.texture.mipmaps;if(te&&te.length>0?t.bindFramebuffer(n.FRAMEBUFFER,b.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,b.__webglFramebuffer),b.__webglDepthbuffer===void 0)b.__webglDepthbuffer=n.createRenderbuffer(),Ie(b.__webglDepthbuffer,P,!1);else{const ae=P.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Y=b.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,Y),n.framebufferRenderbuffer(n.FRAMEBUFFER,ae,n.RENDERBUFFER,Y)}}t.bindFramebuffer(n.FRAMEBUFFER,null)}function ut(P,b,G){const te=i.get(P);b!==void 0&&_e(te.__webglFramebuffer,P,P.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),G!==void 0&&Ye(P)}function He(P){const b=P.texture,G=i.get(P),te=i.get(b);P.addEventListener("dispose",A);const ae=P.textures,Y=P.isWebGLCubeRenderTarget===!0,Te=ae.length>1;if(Te||(te.__webglTexture===void 0&&(te.__webglTexture=n.createTexture()),te.__version=b.version,a.memory.textures++),Y){G.__webglFramebuffer=[];for(let de=0;de<6;de++)if(b.mipmaps&&b.mipmaps.length>0){G.__webglFramebuffer[de]=[];for(let we=0;we<b.mipmaps.length;we++)G.__webglFramebuffer[de][we]=n.createFramebuffer()}else G.__webglFramebuffer[de]=n.createFramebuffer()}else{if(b.mipmaps&&b.mipmaps.length>0){G.__webglFramebuffer=[];for(let de=0;de<b.mipmaps.length;de++)G.__webglFramebuffer[de]=n.createFramebuffer()}else G.__webglFramebuffer=n.createFramebuffer();if(Te)for(let de=0,we=ae.length;de<we;de++){const Se=i.get(ae[de]);Se.__webglTexture===void 0&&(Se.__webglTexture=n.createTexture(),a.memory.textures++)}if(P.samples>0&&ve(P)===!1){G.__webglMultisampledFramebuffer=n.createFramebuffer(),G.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,G.__webglMultisampledFramebuffer);for(let de=0;de<ae.length;de++){const we=ae[de];G.__webglColorRenderbuffer[de]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,G.__webglColorRenderbuffer[de]);const Se=s.convert(we.format,we.colorSpace),ie=s.convert(we.type),K=T(we.internalFormat,Se,ie,we.colorSpace,P.isXRRenderTarget===!0),fe=tt(P);n.renderbufferStorageMultisample(n.RENDERBUFFER,fe,K,P.width,P.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+de,n.RENDERBUFFER,G.__webglColorRenderbuffer[de])}n.bindRenderbuffer(n.RENDERBUFFER,null),P.depthBuffer&&(G.__webglDepthRenderbuffer=n.createRenderbuffer(),Ie(G.__webglDepthRenderbuffer,P,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(Y){t.bindTexture(n.TEXTURE_CUBE_MAP,te.__webglTexture),ze(n.TEXTURE_CUBE_MAP,b);for(let de=0;de<6;de++)if(b.mipmaps&&b.mipmaps.length>0)for(let we=0;we<b.mipmaps.length;we++)_e(G.__webglFramebuffer[de][we],P,b,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+de,we);else _e(G.__webglFramebuffer[de],P,b,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+de,0);u(b)&&p(n.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Te){for(let de=0,we=ae.length;de<we;de++){const Se=ae[de],ie=i.get(Se);let K=n.TEXTURE_2D;(P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(K=P.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(K,ie.__webglTexture),ze(K,Se),_e(G.__webglFramebuffer,P,Se,n.COLOR_ATTACHMENT0+de,K,0),u(Se)&&p(K)}t.unbindTexture()}else{let de=n.TEXTURE_2D;if((P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(de=P.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(de,te.__webglTexture),ze(de,b),b.mipmaps&&b.mipmaps.length>0)for(let we=0;we<b.mipmaps.length;we++)_e(G.__webglFramebuffer[we],P,b,n.COLOR_ATTACHMENT0,de,we);else _e(G.__webglFramebuffer,P,b,n.COLOR_ATTACHMENT0,de,0);u(b)&&p(de),t.unbindTexture()}P.depthBuffer&&Ye(P)}function ft(P){const b=P.textures;for(let G=0,te=b.length;G<te;G++){const ae=b[G];if(u(ae)){const Y=R(P),Te=i.get(ae).__webglTexture;t.bindTexture(Y,Te),p(Y),t.unbindTexture()}}}const U=[],Ve=[];function We(P){if(P.samples>0){if(ve(P)===!1){const b=P.textures,G=P.width,te=P.height;let ae=n.COLOR_BUFFER_BIT;const Y=P.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Te=i.get(P),de=b.length>1;if(de)for(let Se=0;Se<b.length;Se++)t.bindFramebuffer(n.FRAMEBUFFER,Te.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Se,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,Te.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Se,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,Te.__webglMultisampledFramebuffer);const we=P.texture.mipmaps;we&&we.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Te.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Te.__webglFramebuffer);for(let Se=0;Se<b.length;Se++){if(P.resolveDepthBuffer&&(P.depthBuffer&&(ae|=n.DEPTH_BUFFER_BIT),P.stencilBuffer&&P.resolveStencilBuffer&&(ae|=n.STENCIL_BUFFER_BIT)),de){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,Te.__webglColorRenderbuffer[Se]);const ie=i.get(b[Se]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,ie,0)}n.blitFramebuffer(0,0,G,te,0,0,G,te,ae,n.NEAREST),c===!0&&(U.length=0,Ve.length=0,U.push(n.COLOR_ATTACHMENT0+Se),P.depthBuffer&&P.resolveDepthBuffer===!1&&(U.push(Y),Ve.push(Y),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,Ve)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,U))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),de)for(let Se=0;Se<b.length;Se++){t.bindFramebuffer(n.FRAMEBUFFER,Te.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Se,n.RENDERBUFFER,Te.__webglColorRenderbuffer[Se]);const ie=i.get(b[Se]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,Te.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Se,n.TEXTURE_2D,ie,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Te.__webglMultisampledFramebuffer)}else if(P.depthBuffer&&P.resolveDepthBuffer===!1&&c){const b=P.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[b])}}}function tt(P){return Math.min(r.maxSamples,P.samples)}function ve(P){const b=i.get(P);return P.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&b.__useRenderToTexture!==!1}function dt(P){const b=a.render.frame;h.get(P)!==b&&(h.set(P,b),P.update())}function Ce(P,b){const G=P.colorSpace,te=P.format,ae=P.type;return P.isCompressedTexture===!0||P.isVideoTexture===!0||G!==Ji&&G!==si&&(ot.getTransfer(G)===gt?(te!==Mn||ae!==Rn)&&qe("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):wt("WebGLTextures: Unsupported texture color space:",G)),b}function oe(P){return typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement?(l.width=P.naturalWidth||P.width,l.height=P.naturalHeight||P.height):typeof VideoFrame<"u"&&P instanceof VideoFrame?(l.width=P.displayWidth,l.height=P.displayHeight):(l.width=P.width,l.height=P.height),l}this.allocateTextureUnit=L,this.resetTextureUnits=D,this.setTexture2D=H,this.setTexture2DArray=F,this.setTexture3D=Q,this.setTextureCube=O,this.rebindTextures=ut,this.setupRenderTarget=He,this.updateRenderTargetMipmap=ft,this.updateMultisampleRenderTarget=We,this.setupDepthRenderbuffer=Ye,this.setupFrameBufferTexture=_e,this.useMultisampledRTT=ve}function nm(n,e){function t(i,r=si){let s;const a=ot.getTransfer(r);if(i===Rn)return n.UNSIGNED_BYTE;if(i===ho)return n.UNSIGNED_SHORT_4_4_4_4;if(i===fo)return n.UNSIGNED_SHORT_5_5_5_1;if(i===Ql)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===ec)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===Jl)return n.BYTE;if(i===Zl)return n.SHORT;if(i===Er)return n.UNSIGNED_SHORT;if(i===co)return n.INT;if(i===Ri)return n.UNSIGNED_INT;if(i===Hn)return n.FLOAT;if(i===er)return n.HALF_FLOAT;if(i===tc)return n.ALPHA;if(i===nc)return n.RGB;if(i===Mn)return n.RGBA;if(i===wr)return n.DEPTH_COMPONENT;if(i===Rr)return n.DEPTH_STENCIL;if(i===ic)return n.RED;if(i===uo)return n.RED_INTEGER;if(i===po)return n.RG;if(i===mo)return n.RG_INTEGER;if(i===go)return n.RGBA_INTEGER;if(i===os||i===ls||i===cs||i===hs)if(a===gt)if(s=e.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(i===os)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===ls)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===cs)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===hs)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=e.get("WEBGL_compressed_texture_s3tc"),s!==null){if(i===os)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===ls)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===cs)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===hs)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Ea||i===Aa||i===wa||i===Ra)if(s=e.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(i===Ea)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Aa)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===wa)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Ra)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Ca||i===Pa||i===La)if(s=e.get("WEBGL_compressed_texture_etc"),s!==null){if(i===Ca||i===Pa)return a===gt?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(i===La)return a===gt?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===Da||i===Ia||i===Ua||i===Na||i===Fa||i===Oa||i===Ba||i===ka||i===za||i===Va||i===Ga||i===Ha||i===Wa||i===Xa)if(s=e.get("WEBGL_compressed_texture_astc"),s!==null){if(i===Da)return a===gt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Ia)return a===gt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Ua)return a===gt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Na)return a===gt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Fa)return a===gt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Oa)return a===gt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Ba)return a===gt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===ka)return a===gt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===za)return a===gt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Va)return a===gt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Ga)return a===gt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Ha)return a===gt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===Wa)return a===gt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Xa)return a===gt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===qa||i===Ya||i===ja)if(s=e.get("EXT_texture_compression_bptc"),s!==null){if(i===qa)return a===gt?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Ya)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===ja)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===$a||i===Ka||i===Ja||i===Za)if(s=e.get("EXT_texture_compression_rgtc"),s!==null){if(i===$a)return s.COMPRESSED_RED_RGTC1_EXT;if(i===Ka)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Ja)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Za)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Ar?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}const im=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,rm=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class sm{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){const i=new _c(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,i=new Pn({vertexShader:im,fragmentShader:rm,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new bt(new Vt(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class am extends tr{constructor(e,t){super();const i=this;let r=null,s=1,a=null,o="local-floor",c=1,l=null,h=null,f=null,m=null,d=null,_=null;const M=typeof XRWebGLBinding<"u",u=new sm,p={},R=t.getContextAttributes();let T=null,y=null;const S=[],v=[],A=new Ne;let g=null;const E=new dn;E.viewport=new Rt;const x=new dn;x.viewport=new Rt;const C=[E,x],D=new Ef;let L=null,k=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(ne){let se=S[ne];return se===void 0&&(se=new Ks,S[ne]=se),se.getTargetRaySpace()},this.getControllerGrip=function(ne){let se=S[ne];return se===void 0&&(se=new Ks,S[ne]=se),se.getGripSpace()},this.getHand=function(ne){let se=S[ne];return se===void 0&&(se=new Ks,S[ne]=se),se.getHandSpace()};function H(ne){const se=v.indexOf(ne.inputSource);if(se===-1)return;const _e=S[se];_e!==void 0&&(_e.update(ne.inputSource,ne.frame,l||a),_e.dispatchEvent({type:ne.type,data:ne.inputSource}))}function F(){r.removeEventListener("select",H),r.removeEventListener("selectstart",H),r.removeEventListener("selectend",H),r.removeEventListener("squeeze",H),r.removeEventListener("squeezestart",H),r.removeEventListener("squeezeend",H),r.removeEventListener("end",F),r.removeEventListener("inputsourceschange",Q);for(let ne=0;ne<S.length;ne++){const se=v[ne];se!==null&&(v[ne]=null,S[ne].disconnect(se))}L=null,k=null,u.reset();for(const ne in p)delete p[ne];e.setRenderTarget(T),d=null,m=null,f=null,r=null,y=null,lt.stop(),i.isPresenting=!1,e.setPixelRatio(g),e.setSize(A.width,A.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(ne){s=ne,i.isPresenting===!0&&qe("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(ne){o=ne,i.isPresenting===!0&&qe("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function(ne){l=ne},this.getBaseLayer=function(){return m!==null?m:d},this.getBinding=function(){return f===null&&M&&(f=new XRWebGLBinding(r,t)),f},this.getFrame=function(){return _},this.getSession=function(){return r},this.setSession=async function(ne){if(r=ne,r!==null){if(T=e.getRenderTarget(),r.addEventListener("select",H),r.addEventListener("selectstart",H),r.addEventListener("selectend",H),r.addEventListener("squeeze",H),r.addEventListener("squeezestart",H),r.addEventListener("squeezeend",H),r.addEventListener("end",F),r.addEventListener("inputsourceschange",Q),R.xrCompatible!==!0&&await t.makeXRCompatible(),g=e.getPixelRatio(),e.getSize(A),M&&"createProjectionLayer"in XRWebGLBinding.prototype){let _e=null,Ie=null,Re=null;R.depth&&(Re=R.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,_e=R.stencil?Rr:wr,Ie=R.stencil?Ar:Ri);const Ye={colorFormat:t.RGBA8,depthFormat:Re,scaleFactor:s};f=this.getBinding(),m=f.createProjectionLayer(Ye),r.updateRenderState({layers:[m]}),e.setPixelRatio(1),e.setSize(m.textureWidth,m.textureHeight,!1),y=new Ci(m.textureWidth,m.textureHeight,{format:Mn,type:Rn,depthTexture:new gc(m.textureWidth,m.textureHeight,Ie,void 0,void 0,void 0,void 0,void 0,void 0,_e),stencilBuffer:R.stencil,colorSpace:e.outputColorSpace,samples:R.antialias?4:0,resolveDepthBuffer:m.ignoreDepthValues===!1,resolveStencilBuffer:m.ignoreDepthValues===!1})}else{const _e={antialias:R.antialias,alpha:!0,depth:R.depth,stencil:R.stencil,framebufferScaleFactor:s};d=new XRWebGLLayer(r,t,_e),r.updateRenderState({baseLayer:d}),e.setPixelRatio(1),e.setSize(d.framebufferWidth,d.framebufferHeight,!1),y=new Ci(d.framebufferWidth,d.framebufferHeight,{format:Mn,type:Rn,colorSpace:e.outputColorSpace,stencilBuffer:R.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(c),l=null,a=await r.requestReferenceSpace(o),lt.setContext(r),lt.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return u.getDepthTexture()};function Q(ne){for(let se=0;se<ne.removed.length;se++){const _e=ne.removed[se],Ie=v.indexOf(_e);Ie>=0&&(v[Ie]=null,S[Ie].disconnect(_e))}for(let se=0;se<ne.added.length;se++){const _e=ne.added[se];let Ie=v.indexOf(_e);if(Ie===-1){for(let Ye=0;Ye<S.length;Ye++)if(Ye>=v.length){v.push(_e),Ie=Ye;break}else if(v[Ye]===null){v[Ye]=_e,Ie=Ye;break}if(Ie===-1)break}const Re=S[Ie];Re&&Re.connect(_e)}}const O=new B,ee=new B;function re(ne,se,_e){O.setFromMatrixPosition(se.matrixWorld),ee.setFromMatrixPosition(_e.matrixWorld);const Ie=O.distanceTo(ee),Re=se.projectionMatrix.elements,Ye=_e.projectionMatrix.elements,ut=Re[14]/(Re[10]-1),He=Re[14]/(Re[10]+1),ft=(Re[9]+1)/Re[5],U=(Re[9]-1)/Re[5],Ve=(Re[8]-1)/Re[0],We=(Ye[8]+1)/Ye[0],tt=ut*Ve,ve=ut*We,dt=Ie/(-Ve+We),Ce=dt*-Ve;if(se.matrixWorld.decompose(ne.position,ne.quaternion,ne.scale),ne.translateX(Ce),ne.translateZ(dt),ne.matrixWorld.compose(ne.position,ne.quaternion,ne.scale),ne.matrixWorldInverse.copy(ne.matrixWorld).invert(),Re[10]===-1)ne.projectionMatrix.copy(se.projectionMatrix),ne.projectionMatrixInverse.copy(se.projectionMatrixInverse);else{const oe=ut+dt,P=He+dt,b=tt-Ce,G=ve+(Ie-Ce),te=ft*He/P*oe,ae=U*He/P*oe;ne.projectionMatrix.makePerspective(b,G,te,ae,oe,P),ne.projectionMatrixInverse.copy(ne.projectionMatrix).invert()}}function be(ne,se){se===null?ne.matrixWorld.copy(ne.matrix):ne.matrixWorld.multiplyMatrices(se.matrixWorld,ne.matrix),ne.matrixWorldInverse.copy(ne.matrixWorld).invert()}this.updateCamera=function(ne){if(r===null)return;let se=ne.near,_e=ne.far;u.texture!==null&&(u.depthNear>0&&(se=u.depthNear),u.depthFar>0&&(_e=u.depthFar)),D.near=x.near=E.near=se,D.far=x.far=E.far=_e,(L!==D.near||k!==D.far)&&(r.updateRenderState({depthNear:D.near,depthFar:D.far}),L=D.near,k=D.far),D.layers.mask=ne.layers.mask|6,E.layers.mask=D.layers.mask&3,x.layers.mask=D.layers.mask&5;const Ie=ne.parent,Re=D.cameras;be(D,Ie);for(let Ye=0;Ye<Re.length;Ye++)be(Re[Ye],Ie);Re.length===2?re(D,E,x):D.projectionMatrix.copy(E.projectionMatrix),ze(ne,D,Ie)};function ze(ne,se,_e){_e===null?ne.matrix.copy(se.matrixWorld):(ne.matrix.copy(_e.matrixWorld),ne.matrix.invert(),ne.matrix.multiply(se.matrixWorld)),ne.matrix.decompose(ne.position,ne.quaternion,ne.scale),ne.updateMatrixWorld(!0),ne.projectionMatrix.copy(se.projectionMatrix),ne.projectionMatrixInverse.copy(se.projectionMatrixInverse),ne.isPerspectiveCamera&&(ne.fov=Qa*2*Math.atan(1/ne.projectionMatrix.elements[5]),ne.zoom=1)}this.getCamera=function(){return D},this.getFoveation=function(){if(!(m===null&&d===null))return c},this.setFoveation=function(ne){c=ne,m!==null&&(m.fixedFoveation=ne),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=ne)},this.hasDepthSensing=function(){return u.texture!==null},this.getDepthSensingMesh=function(){return u.getMesh(D)},this.getCameraTexture=function(ne){return p[ne]};let Je=null;function st(ne,se){if(h=se.getViewerPose(l||a),_=se,h!==null){const _e=h.views;d!==null&&(e.setRenderTargetFramebuffer(y,d.framebuffer),e.setRenderTarget(y));let Ie=!1;_e.length!==D.cameras.length&&(D.cameras.length=0,Ie=!0);for(let He=0;He<_e.length;He++){const ft=_e[He];let U=null;if(d!==null)U=d.getViewport(ft);else{const We=f.getViewSubImage(m,ft);U=We.viewport,He===0&&(e.setRenderTargetTextures(y,We.colorTexture,We.depthStencilTexture),e.setRenderTarget(y))}let Ve=C[He];Ve===void 0&&(Ve=new dn,Ve.layers.enable(He),Ve.viewport=new Rt,C[He]=Ve),Ve.matrix.fromArray(ft.transform.matrix),Ve.matrix.decompose(Ve.position,Ve.quaternion,Ve.scale),Ve.projectionMatrix.fromArray(ft.projectionMatrix),Ve.projectionMatrixInverse.copy(Ve.projectionMatrix).invert(),Ve.viewport.set(U.x,U.y,U.width,U.height),He===0&&(D.matrix.copy(Ve.matrix),D.matrix.decompose(D.position,D.quaternion,D.scale)),Ie===!0&&D.cameras.push(Ve)}const Re=r.enabledFeatures;if(Re&&Re.includes("depth-sensing")&&r.depthUsage=="gpu-optimized"&&M){f=i.getBinding();const He=f.getDepthInformation(_e[0]);He&&He.isValid&&He.texture&&u.init(He,r.renderState)}if(Re&&Re.includes("camera-access")&&M){e.state.unbindTexture(),f=i.getBinding();for(let He=0;He<_e.length;He++){const ft=_e[He].camera;if(ft){let U=p[ft];U||(U=new _c,p[ft]=U);const Ve=f.getCameraImage(ft);U.sourceTexture=Ve}}}}for(let _e=0;_e<S.length;_e++){const Ie=v[_e],Re=S[_e];Ie!==null&&Re!==void 0&&Re.update(Ie,se,l||a)}Je&&Je(ne,se),se.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:se}),_=null}const lt=new Tc;lt.setAnimationLoop(st),this.setAnimationLoop=function(ne){Je=ne},this.dispose=function(){}}}const bi=new Cn,om=new Mt;function lm(n,e){function t(u,p){u.matrixAutoUpdate===!0&&u.updateMatrix(),p.value.copy(u.matrix)}function i(u,p){p.color.getRGB(u.fogColor.value,uc(n)),p.isFog?(u.fogNear.value=p.near,u.fogFar.value=p.far):p.isFogExp2&&(u.fogDensity.value=p.density)}function r(u,p,R,T,y){p.isMeshBasicMaterial||p.isMeshLambertMaterial?s(u,p):p.isMeshToonMaterial?(s(u,p),f(u,p)):p.isMeshPhongMaterial?(s(u,p),h(u,p)):p.isMeshStandardMaterial?(s(u,p),m(u,p),p.isMeshPhysicalMaterial&&d(u,p,y)):p.isMeshMatcapMaterial?(s(u,p),_(u,p)):p.isMeshDepthMaterial?s(u,p):p.isMeshDistanceMaterial?(s(u,p),M(u,p)):p.isMeshNormalMaterial?s(u,p):p.isLineBasicMaterial?(a(u,p),p.isLineDashedMaterial&&o(u,p)):p.isPointsMaterial?c(u,p,R,T):p.isSpriteMaterial?l(u,p):p.isShadowMaterial?(u.color.value.copy(p.color),u.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function s(u,p){u.opacity.value=p.opacity,p.color&&u.diffuse.value.copy(p.color),p.emissive&&u.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(u.map.value=p.map,t(p.map,u.mapTransform)),p.alphaMap&&(u.alphaMap.value=p.alphaMap,t(p.alphaMap,u.alphaMapTransform)),p.bumpMap&&(u.bumpMap.value=p.bumpMap,t(p.bumpMap,u.bumpMapTransform),u.bumpScale.value=p.bumpScale,p.side===en&&(u.bumpScale.value*=-1)),p.normalMap&&(u.normalMap.value=p.normalMap,t(p.normalMap,u.normalMapTransform),u.normalScale.value.copy(p.normalScale),p.side===en&&u.normalScale.value.negate()),p.displacementMap&&(u.displacementMap.value=p.displacementMap,t(p.displacementMap,u.displacementMapTransform),u.displacementScale.value=p.displacementScale,u.displacementBias.value=p.displacementBias),p.emissiveMap&&(u.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,u.emissiveMapTransform)),p.specularMap&&(u.specularMap.value=p.specularMap,t(p.specularMap,u.specularMapTransform)),p.alphaTest>0&&(u.alphaTest.value=p.alphaTest);const R=e.get(p),T=R.envMap,y=R.envMapRotation;T&&(u.envMap.value=T,bi.copy(y),bi.x*=-1,bi.y*=-1,bi.z*=-1,T.isCubeTexture&&T.isRenderTargetTexture===!1&&(bi.y*=-1,bi.z*=-1),u.envMapRotation.value.setFromMatrix4(om.makeRotationFromEuler(bi)),u.flipEnvMap.value=T.isCubeTexture&&T.isRenderTargetTexture===!1?-1:1,u.reflectivity.value=p.reflectivity,u.ior.value=p.ior,u.refractionRatio.value=p.refractionRatio),p.lightMap&&(u.lightMap.value=p.lightMap,u.lightMapIntensity.value=p.lightMapIntensity,t(p.lightMap,u.lightMapTransform)),p.aoMap&&(u.aoMap.value=p.aoMap,u.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,u.aoMapTransform))}function a(u,p){u.diffuse.value.copy(p.color),u.opacity.value=p.opacity,p.map&&(u.map.value=p.map,t(p.map,u.mapTransform))}function o(u,p){u.dashSize.value=p.dashSize,u.totalSize.value=p.dashSize+p.gapSize,u.scale.value=p.scale}function c(u,p,R,T){u.diffuse.value.copy(p.color),u.opacity.value=p.opacity,u.size.value=p.size*R,u.scale.value=T*.5,p.map&&(u.map.value=p.map,t(p.map,u.uvTransform)),p.alphaMap&&(u.alphaMap.value=p.alphaMap,t(p.alphaMap,u.alphaMapTransform)),p.alphaTest>0&&(u.alphaTest.value=p.alphaTest)}function l(u,p){u.diffuse.value.copy(p.color),u.opacity.value=p.opacity,u.rotation.value=p.rotation,p.map&&(u.map.value=p.map,t(p.map,u.mapTransform)),p.alphaMap&&(u.alphaMap.value=p.alphaMap,t(p.alphaMap,u.alphaMapTransform)),p.alphaTest>0&&(u.alphaTest.value=p.alphaTest)}function h(u,p){u.specular.value.copy(p.specular),u.shininess.value=Math.max(p.shininess,1e-4)}function f(u,p){p.gradientMap&&(u.gradientMap.value=p.gradientMap)}function m(u,p){u.metalness.value=p.metalness,p.metalnessMap&&(u.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,u.metalnessMapTransform)),u.roughness.value=p.roughness,p.roughnessMap&&(u.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,u.roughnessMapTransform)),p.envMap&&(u.envMapIntensity.value=p.envMapIntensity)}function d(u,p,R){u.ior.value=p.ior,p.sheen>0&&(u.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),u.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(u.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,u.sheenColorMapTransform)),p.sheenRoughnessMap&&(u.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,u.sheenRoughnessMapTransform))),p.clearcoat>0&&(u.clearcoat.value=p.clearcoat,u.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(u.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,u.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(u.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,u.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(u.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,u.clearcoatNormalMapTransform),u.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===en&&u.clearcoatNormalScale.value.negate())),p.dispersion>0&&(u.dispersion.value=p.dispersion),p.iridescence>0&&(u.iridescence.value=p.iridescence,u.iridescenceIOR.value=p.iridescenceIOR,u.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],u.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(u.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,u.iridescenceMapTransform)),p.iridescenceThicknessMap&&(u.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,u.iridescenceThicknessMapTransform))),p.transmission>0&&(u.transmission.value=p.transmission,u.transmissionSamplerMap.value=R.texture,u.transmissionSamplerSize.value.set(R.width,R.height),p.transmissionMap&&(u.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,u.transmissionMapTransform)),u.thickness.value=p.thickness,p.thicknessMap&&(u.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,u.thicknessMapTransform)),u.attenuationDistance.value=p.attenuationDistance,u.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(u.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(u.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,u.anisotropyMapTransform))),u.specularIntensity.value=p.specularIntensity,u.specularColor.value.copy(p.specularColor),p.specularColorMap&&(u.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,u.specularColorMapTransform)),p.specularIntensityMap&&(u.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,u.specularIntensityMapTransform))}function _(u,p){p.matcap&&(u.matcap.value=p.matcap)}function M(u,p){const R=e.get(p).light;u.referencePosition.value.setFromMatrixPosition(R.matrixWorld),u.nearDistance.value=R.shadow.camera.near,u.farDistance.value=R.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:r}}function cm(n,e,t,i){let r={},s={},a=[];const o=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function c(R,T){const y=T.program;i.uniformBlockBinding(R,y)}function l(R,T){let y=r[R.id];y===void 0&&(_(R),y=h(R),r[R.id]=y,R.addEventListener("dispose",u));const S=T.program;i.updateUBOMapping(R,S);const v=e.render.frame;s[R.id]!==v&&(m(R),s[R.id]=v)}function h(R){const T=f();R.__bindingPointIndex=T;const y=n.createBuffer(),S=R.__size,v=R.usage;return n.bindBuffer(n.UNIFORM_BUFFER,y),n.bufferData(n.UNIFORM_BUFFER,S,v),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,T,y),y}function f(){for(let R=0;R<o;R++)if(a.indexOf(R)===-1)return a.push(R),R;return wt("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function m(R){const T=r[R.id],y=R.uniforms,S=R.__cache;n.bindBuffer(n.UNIFORM_BUFFER,T);for(let v=0,A=y.length;v<A;v++){const g=Array.isArray(y[v])?y[v]:[y[v]];for(let E=0,x=g.length;E<x;E++){const C=g[E];if(d(C,v,E,S)===!0){const D=C.__offset,L=Array.isArray(C.value)?C.value:[C.value];let k=0;for(let H=0;H<L.length;H++){const F=L[H],Q=M(F);typeof F=="number"||typeof F=="boolean"?(C.__data[0]=F,n.bufferSubData(n.UNIFORM_BUFFER,D+k,C.__data)):F.isMatrix3?(C.__data[0]=F.elements[0],C.__data[1]=F.elements[1],C.__data[2]=F.elements[2],C.__data[3]=0,C.__data[4]=F.elements[3],C.__data[5]=F.elements[4],C.__data[6]=F.elements[5],C.__data[7]=0,C.__data[8]=F.elements[6],C.__data[9]=F.elements[7],C.__data[10]=F.elements[8],C.__data[11]=0):(F.toArray(C.__data,k),k+=Q.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,D,C.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function d(R,T,y,S){const v=R.value,A=T+"_"+y;if(S[A]===void 0)return typeof v=="number"||typeof v=="boolean"?S[A]=v:S[A]=v.clone(),!0;{const g=S[A];if(typeof v=="number"||typeof v=="boolean"){if(g!==v)return S[A]=v,!0}else if(g.equals(v)===!1)return g.copy(v),!0}return!1}function _(R){const T=R.uniforms;let y=0;const S=16;for(let A=0,g=T.length;A<g;A++){const E=Array.isArray(T[A])?T[A]:[T[A]];for(let x=0,C=E.length;x<C;x++){const D=E[x],L=Array.isArray(D.value)?D.value:[D.value];for(let k=0,H=L.length;k<H;k++){const F=L[k],Q=M(F),O=y%S,ee=O%Q.boundary,re=O+ee;y+=ee,re!==0&&S-re<Q.storage&&(y+=S-re),D.__data=new Float32Array(Q.storage/Float32Array.BYTES_PER_ELEMENT),D.__offset=y,y+=Q.storage}}}const v=y%S;return v>0&&(y+=S-v),R.__size=y,R.__cache={},this}function M(R){const T={boundary:0,storage:0};return typeof R=="number"||typeof R=="boolean"?(T.boundary=4,T.storage=4):R.isVector2?(T.boundary=8,T.storage=8):R.isVector3||R.isColor?(T.boundary=16,T.storage=12):R.isVector4?(T.boundary=16,T.storage=16):R.isMatrix3?(T.boundary=48,T.storage=48):R.isMatrix4?(T.boundary=64,T.storage=64):R.isTexture?qe("WebGLRenderer: Texture samplers can not be part of an uniforms group."):qe("WebGLRenderer: Unsupported uniform value type.",R),T}function u(R){const T=R.target;T.removeEventListener("dispose",u);const y=a.indexOf(T.__bindingPointIndex);a.splice(y,1),n.deleteBuffer(r[T.id]),delete r[T.id],delete s[T.id]}function p(){for(const R in r)n.deleteBuffer(r[R]);a=[],r={},s={}}return{bind:c,update:l,dispose:p}}const hm=new Uint16Array([11481,15204,11534,15171,11808,15015,12385,14843,12894,14716,13396,14600,13693,14483,13976,14366,14237,14171,14405,13961,14511,13770,14605,13598,14687,13444,14760,13305,14822,13066,14876,12857,14923,12675,14963,12517,14997,12379,15025,12230,15049,12023,15070,11843,15086,11687,15100,11551,15111,11433,15120,11330,15127,11217,15132,11060,15135,10922,15138,10801,15139,10695,15139,10600,13012,14923,13020,14917,13064,14886,13176,14800,13349,14666,13513,14526,13724,14398,13960,14230,14200,14020,14383,13827,14488,13651,14583,13491,14667,13348,14740,13132,14803,12908,14856,12713,14901,12542,14938,12394,14968,12241,14992,12017,15010,11822,15024,11654,15034,11507,15041,11380,15044,11269,15044,11081,15042,10913,15037,10764,15031,10635,15023,10520,15014,10419,15003,10330,13657,14676,13658,14673,13670,14660,13698,14622,13750,14547,13834,14442,13956,14317,14112,14093,14291,13889,14407,13704,14499,13538,14586,13389,14664,13201,14733,12966,14792,12758,14842,12577,14882,12418,14915,12272,14940,12033,14959,11826,14972,11646,14980,11490,14983,11355,14983,11212,14979,11008,14971,10830,14961,10675,14950,10540,14936,10420,14923,10315,14909,10204,14894,10041,14089,14460,14090,14459,14096,14452,14112,14431,14141,14388,14186,14305,14252,14130,14341,13941,14399,13756,14467,13585,14539,13430,14610,13272,14677,13026,14737,12808,14790,12617,14833,12449,14869,12303,14896,12065,14916,11845,14929,11655,14937,11490,14939,11347,14936,11184,14930,10970,14921,10783,14912,10621,14900,10480,14885,10356,14867,10247,14848,10062,14827,9894,14805,9745,14400,14208,14400,14206,14402,14198,14406,14174,14415,14122,14427,14035,14444,13913,14469,13767,14504,13613,14548,13463,14598,13324,14651,13082,14704,12858,14752,12658,14795,12483,14831,12330,14860,12106,14881,11875,14895,11675,14903,11501,14905,11351,14903,11178,14900,10953,14892,10757,14880,10589,14865,10442,14847,10313,14827,10162,14805,9965,14782,9792,14757,9642,14731,9507,14562,13883,14562,13883,14563,13877,14566,13862,14570,13830,14576,13773,14584,13689,14595,13582,14613,13461,14637,13336,14668,13120,14704,12897,14741,12695,14776,12516,14808,12358,14835,12150,14856,11910,14870,11701,14878,11519,14882,11361,14884,11187,14880,10951,14871,10748,14858,10572,14842,10418,14823,10286,14801,10099,14777,9897,14751,9722,14725,9567,14696,9430,14666,9309,14702,13604,14702,13604,14702,13600,14703,13591,14705,13570,14707,13533,14709,13477,14712,13400,14718,13305,14727,13106,14743,12907,14762,12716,14784,12539,14807,12380,14827,12190,14844,11943,14855,11727,14863,11539,14870,11376,14871,11204,14868,10960,14858,10748,14845,10565,14829,10406,14809,10269,14786,10058,14761,9852,14734,9671,14705,9512,14674,9374,14641,9253,14608,9076,14821,13366,14821,13365,14821,13364,14821,13358,14821,13344,14821,13320,14819,13252,14817,13145,14815,13011,14814,12858,14817,12698,14823,12539,14832,12389,14841,12214,14850,11968,14856,11750,14861,11558,14866,11390,14867,11226,14862,10972,14853,10754,14840,10565,14823,10401,14803,10259,14780,10032,14754,9820,14725,9635,14694,9473,14661,9333,14627,9203,14593,8988,14557,8798,14923,13014,14922,13014,14922,13012,14922,13004,14920,12987,14919,12957,14915,12907,14909,12834,14902,12738,14894,12623,14888,12498,14883,12370,14880,12203,14878,11970,14875,11759,14873,11569,14874,11401,14872,11243,14865,10986,14855,10762,14842,10568,14825,10401,14804,10255,14781,10017,14754,9799,14725,9611,14692,9445,14658,9301,14623,9139,14587,8920,14548,8729,14509,8562,15008,12672,15008,12672,15008,12671,15007,12667,15005,12656,15001,12637,14997,12605,14989,12556,14978,12490,14966,12407,14953,12313,14940,12136,14927,11934,14914,11742,14903,11563,14896,11401,14889,11247,14879,10992,14866,10767,14851,10570,14833,10400,14812,10252,14789,10007,14761,9784,14731,9592,14698,9424,14663,9279,14627,9088,14588,8868,14548,8676,14508,8508,14467,8360,15080,12386,15080,12386,15079,12385,15078,12383,15076,12378,15072,12367,15066,12347,15057,12315,15045,12253,15030,12138,15012,11998,14993,11845,14972,11685,14951,11530,14935,11383,14920,11228,14904,10981,14887,10762,14870,10567,14850,10397,14827,10248,14803,9997,14774,9771,14743,9578,14710,9407,14674,9259,14637,9048,14596,8826,14555,8632,14514,8464,14471,8317,14427,8182,15139,12008,15139,12008,15138,12008,15137,12007,15135,12003,15130,11990,15124,11969,15115,11929,15102,11872,15086,11794,15064,11693,15041,11581,15013,11459,14987,11336,14966,11170,14944,10944,14921,10738,14898,10552,14875,10387,14850,10239,14824,9983,14794,9758,14762,9563,14728,9392,14692,9244,14653,9014,14611,8791,14569,8597,14526,8427,14481,8281,14436,8110,14391,7885,15188,11617,15188,11617,15187,11617,15186,11618,15183,11617,15179,11612,15173,11601,15163,11581,15150,11546,15133,11495,15110,11427,15083,11346,15051,11246,15024,11057,14996,10868,14967,10687,14938,10517,14911,10362,14882,10206,14853,9956,14821,9737,14787,9543,14752,9375,14715,9228,14675,8980,14632,8760,14589,8565,14544,8395,14498,8248,14451,8049,14404,7824,14357,7630,15228,11298,15228,11298,15227,11299,15226,11301,15223,11303,15219,11302,15213,11299,15204,11290,15191,11271,15174,11217,15150,11129,15119,11015,15087,10886,15057,10744,15024,10599,14990,10455,14957,10318,14924,10143,14891,9911,14856,9701,14820,9516,14782,9352,14744,9200,14703,8946,14659,8725,14615,8533,14568,8366,14521,8220,14472,7992,14423,7770,14374,7578,14315,7408,15260,10819,15260,10819,15259,10822,15258,10826,15256,10832,15251,10836,15246,10841,15237,10838,15225,10821,15207,10788,15183,10734,15151,10660,15120,10571,15087,10469,15049,10359,15012,10249,14974,10041,14937,9837,14900,9647,14860,9475,14820,9320,14779,9147,14736,8902,14691,8688,14646,8499,14598,8335,14549,8189,14499,7940,14448,7720,14397,7529,14347,7363,14256,7218,15285,10410,15285,10411,15285,10413,15284,10418,15282,10425,15278,10434,15272,10442,15264,10449,15252,10445,15235,10433,15210,10403,15179,10358,15149,10301,15113,10218,15073,10059,15033,9894,14991,9726,14951,9565,14909,9413,14865,9273,14822,9073,14777,8845,14730,8641,14682,8459,14633,8300,14583,8129,14531,7883,14479,7670,14426,7482,14373,7321,14305,7176,14201,6939,15305,9939,15305,9940,15305,9945,15304,9955,15302,9967,15298,9989,15293,10010,15286,10033,15274,10044,15258,10045,15233,10022,15205,9975,15174,9903,15136,9808,15095,9697,15053,9578,15009,9451,14965,9327,14918,9198,14871,8973,14825,8766,14775,8579,14725,8408,14675,8259,14622,8058,14569,7821,14515,7615,14460,7435,14405,7276,14350,7108,14256,6866,14149,6653,15321,9444,15321,9445,15321,9448,15320,9458,15317,9470,15314,9490,15310,9515,15302,9540,15292,9562,15276,9579,15251,9577,15226,9559,15195,9519,15156,9463,15116,9389,15071,9304,15025,9208,14978,9023,14927,8838,14878,8661,14827,8496,14774,8344,14722,8206,14667,7973,14612,7749,14556,7555,14499,7382,14443,7229,14385,7025,14322,6791,14210,6588,14100,6409,15333,8920,15333,8921,15332,8927,15332,8943,15329,8965,15326,9002,15322,9048,15316,9106,15307,9162,15291,9204,15267,9221,15244,9221,15212,9196,15175,9134,15133,9043,15088,8930,15040,8801,14990,8665,14938,8526,14886,8391,14830,8261,14775,8087,14719,7866,14661,7664,14603,7482,14544,7322,14485,7178,14426,6936,14367,6713,14281,6517,14166,6348,14054,6198,15341,8360,15341,8361,15341,8366,15341,8379,15339,8399,15336,8431,15332,8473,15326,8527,15318,8585,15302,8632,15281,8670,15258,8690,15227,8690,15191,8664,15149,8612,15104,8543,15055,8456,15001,8360,14948,8259,14892,8122,14834,7923,14776,7734,14716,7558,14656,7397,14595,7250,14534,7070,14472,6835,14410,6628,14350,6443,14243,6283,14125,6135,14010,5889,15348,7715,15348,7717,15348,7725,15347,7745,15345,7780,15343,7836,15339,7905,15334,8e3,15326,8103,15310,8193,15293,8239,15270,8270,15240,8287,15204,8283,15163,8260,15118,8223,15067,8143,15014,8014,14958,7873,14899,7723,14839,7573,14778,7430,14715,7293,14652,7164,14588,6931,14524,6720,14460,6531,14396,6362,14330,6210,14207,6015,14086,5781,13969,5576,15352,7114,15352,7116,15352,7128,15352,7159,15350,7195,15348,7237,15345,7299,15340,7374,15332,7457,15317,7544,15301,7633,15280,7703,15251,7754,15216,7775,15176,7767,15131,7733,15079,7670,15026,7588,14967,7492,14906,7387,14844,7278,14779,7171,14714,6965,14648,6770,14581,6587,14515,6420,14448,6269,14382,6123,14299,5881,14172,5665,14049,5477,13929,5310,15355,6329,15355,6330,15355,6339,15355,6362,15353,6410,15351,6472,15349,6572,15344,6688,15337,6835,15323,6985,15309,7142,15287,7220,15260,7277,15226,7310,15188,7326,15142,7318,15090,7285,15036,7239,14976,7177,14914,7045,14849,6892,14782,6736,14714,6581,14645,6433,14576,6293,14506,6164,14438,5946,14369,5733,14270,5540,14140,5369,14014,5216,13892,5043,15357,5483,15357,5484,15357,5496,15357,5528,15356,5597,15354,5692,15351,5835,15347,6011,15339,6195,15328,6317,15314,6446,15293,6566,15268,6668,15235,6746,15197,6796,15152,6811,15101,6790,15046,6748,14985,6673,14921,6583,14854,6479,14785,6371,14714,6259,14643,6149,14571,5946,14499,5750,14428,5567,14358,5401,14242,5250,14109,5111,13980,4870,13856,4657,15359,4555,15359,4557,15358,4573,15358,4633,15357,4715,15355,4841,15353,5061,15349,5216,15342,5391,15331,5577,15318,5770,15299,5967,15274,6150,15243,6223,15206,6280,15161,6310,15111,6317,15055,6300,14994,6262,14928,6208,14860,6141,14788,5994,14715,5838,14641,5684,14566,5529,14492,5384,14418,5247,14346,5121,14216,4892,14079,4682,13948,4496,13822,4330,15359,3498,15359,3501,15359,3520,15359,3598,15358,3719,15356,3860,15355,4137,15351,4305,15344,4563,15334,4809,15321,5116,15303,5273,15280,5418,15250,5547,15214,5653,15170,5722,15120,5761,15064,5763,15002,5733,14935,5673,14865,5597,14792,5504,14716,5400,14640,5294,14563,5185,14486,5041,14410,4841,14335,4655,14191,4482,14051,4325,13918,4183,13790,4012,15360,2282,15360,2285,15360,2306,15360,2401,15359,2547,15357,2748,15355,3103,15352,3349,15345,3675,15336,4020,15324,4272,15307,4496,15285,4716,15255,4908,15220,5086,15178,5170,15128,5214,15072,5234,15010,5231,14943,5206,14871,5166,14796,5102,14718,4971,14639,4833,14559,4687,14480,4541,14402,4401,14315,4268,14167,4142,14025,3958,13888,3747,13759,3556,15360,923,15360,925,15360,946,15360,1052,15359,1214,15357,1494,15356,1892,15352,2274,15346,2663,15338,3099,15326,3393,15309,3679,15288,3980,15260,4183,15226,4325,15185,4437,15136,4517,15080,4570,15018,4591,14950,4581,14877,4545,14800,4485,14720,4411,14638,4325,14556,4231,14475,4136,14395,3988,14297,3803,14145,3628,13999,3465,13861,3314,13729,3177,15360,263,15360,264,15360,272,15360,325,15359,407,15358,548,15356,780,15352,1144,15347,1580,15339,2099,15328,2425,15312,2795,15292,3133,15264,3329,15232,3517,15191,3689,15143,3819,15088,3923,15025,3978,14956,3999,14882,3979,14804,3931,14722,3855,14639,3756,14554,3645,14470,3529,14388,3409,14279,3289,14124,3173,13975,3055,13834,2848,13701,2658,15360,49,15360,49,15360,52,15360,75,15359,111,15358,201,15356,283,15353,519,15348,726,15340,1045,15329,1415,15314,1795,15295,2173,15269,2410,15237,2649,15197,2866,15150,3054,15095,3140,15032,3196,14963,3228,14888,3236,14808,3224,14725,3191,14639,3146,14553,3088,14466,2976,14382,2836,14262,2692,14103,2549,13952,2409,13808,2278,13674,2154,15360,4,15360,4,15360,4,15360,13,15359,33,15358,59,15357,112,15353,199,15348,302,15341,456,15331,628,15316,827,15297,1082,15272,1332,15241,1601,15202,1851,15156,2069,15101,2172,15039,2256,14970,2314,14894,2348,14813,2358,14728,2344,14640,2311,14551,2263,14463,2203,14376,2133,14247,2059,14084,1915,13930,1761,13784,1609,13648,1464,15360,0,15360,0,15360,0,15360,3,15359,18,15358,26,15357,53,15354,80,15348,97,15341,165,15332,238,15318,326,15299,427,15275,529,15245,654,15207,771,15161,885,15108,994,15046,1089,14976,1170,14900,1229,14817,1266,14731,1284,14641,1282,14550,1260,14460,1223,14370,1174,14232,1116,14066,1050,13909,981,13761,910,13623,839]);let Bn=null;function fm(){return Bn===null&&(Bn=new ef(hm,32,32,po,er),Bn.minFilter=mn,Bn.magFilter=mn,Bn.wrapS=Gn,Bn.wrapT=Gn,Bn.generateMipmaps=!1,Bn.needsUpdate=!0),Bn}class um{constructor(e={}){const{canvas:t=Ah(),context:i=null,depth:r=!0,stencil:s=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:m=!1}=e;this.isWebGLRenderer=!0;let d;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");d=i.getContextAttributes().alpha}else d=a;const _=new Set([go,mo,uo]),M=new Set([Rn,Ri,Er,Ar,ho,fo]),u=new Uint32Array(4),p=new Int32Array(4);let R=null,T=null;const y=[],S=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=li,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const v=this;let A=!1;this._outputColorSpace=Dt;let g=0,E=0,x=null,C=-1,D=null;const L=new Rt,k=new Rt;let H=null;const F=new Ge(0);let Q=0,O=t.width,ee=t.height,re=1,be=null,ze=null;const Je=new Rt(0,0,O,ee),st=new Rt(0,0,O,ee);let lt=!1;const ne=new Mo;let se=!1,_e=!1;const Ie=new Mt,Re=new B,Ye=new Rt,ut={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let He=!1;function ft(){return x===null?re:1}let U=i;function Ve(w,V){return t.getContext(w,V)}try{const w={alpha:!0,depth:r,stencil:s,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:f};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${oo}`),t.addEventListener("webglcontextlost",q,!1),t.addEventListener("webglcontextrestored",j,!1),t.addEventListener("webglcontextcreationerror",he,!1),U===null){const V="webgl2";if(U=Ve(V,w),U===null)throw Ve(V)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(w){throw w("WebGLRenderer: "+w.message),w}let We,tt,ve,dt,Ce,oe,P,b,G,te,ae,Y,Te,de,we,Se,ie,K,fe,me,le,Me,I,N;function W(){We=new bd(U),We.init(),Me=new nm(U,We),tt=new fd(U,We,e,Me),ve=new em(U,We),tt.reversedDepthBuffer&&m&&ve.buffers.depth.setReversed(!0),dt=new yd(U),Ce=new Vp,oe=new tm(U,We,ve,Ce,tt,Me,dt),P=new dd(v),b=new xd(v),G=new wf(U),I=new cd(U,G),te=new Md(U,G,dt,I),ae=new Ed(U,te,G,dt),fe=new Td(U,tt,oe),Se=new ud(Ce),Y=new zp(v,P,b,We,tt,I,Se),Te=new lm(v,Ce),de=new Hp,we=new $p(We),K=new ld(v,P,b,ve,ae,d,c),ie=new Zp(v,ae,tt),N=new cm(U,dt,tt,ve),me=new hd(U,We,dt),le=new Sd(U,We,dt),dt.programs=Y.programs,v.capabilities=tt,v.extensions=We,v.properties=Ce,v.renderLists=de,v.shadowMap=ie,v.state=ve,v.info=dt}W();const Z=new am(v,U);this.xr=Z,this.getContext=function(){return U},this.getContextAttributes=function(){return U.getContextAttributes()},this.forceContextLoss=function(){const w=We.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){const w=We.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return re},this.setPixelRatio=function(w){w!==void 0&&(re=w,this.setSize(O,ee,!1))},this.getSize=function(w){return w.set(O,ee)},this.setSize=function(w,V,$=!0){if(Z.isPresenting){qe("WebGLRenderer: Can't change size while VR device is presenting.");return}O=w,ee=V,t.width=Math.floor(w*re),t.height=Math.floor(V*re),$===!0&&(t.style.width=w+"px",t.style.height=V+"px"),this.setViewport(0,0,w,V)},this.getDrawingBufferSize=function(w){return w.set(O*re,ee*re).floor()},this.setDrawingBufferSize=function(w,V,$){O=w,ee=V,re=$,t.width=Math.floor(w*$),t.height=Math.floor(V*$),this.setViewport(0,0,w,V)},this.getCurrentViewport=function(w){return w.copy(L)},this.getViewport=function(w){return w.copy(Je)},this.setViewport=function(w,V,$,J){w.isVector4?Je.set(w.x,w.y,w.z,w.w):Je.set(w,V,$,J),ve.viewport(L.copy(Je).multiplyScalar(re).round())},this.getScissor=function(w){return w.copy(st)},this.setScissor=function(w,V,$,J){w.isVector4?st.set(w.x,w.y,w.z,w.w):st.set(w,V,$,J),ve.scissor(k.copy(st).multiplyScalar(re).round())},this.getScissorTest=function(){return lt},this.setScissorTest=function(w){ve.setScissorTest(lt=w)},this.setOpaqueSort=function(w){be=w},this.setTransparentSort=function(w){ze=w},this.getClearColor=function(w){return w.copy(K.getClearColor())},this.setClearColor=function(){K.setClearColor(...arguments)},this.getClearAlpha=function(){return K.getClearAlpha()},this.setClearAlpha=function(){K.setClearAlpha(...arguments)},this.clear=function(w=!0,V=!0,$=!0){let J=0;if(w){let X=!1;if(x!==null){const pe=x.texture.format;X=_.has(pe)}if(X){const pe=x.texture.type,xe=M.has(pe),Ae=K.getClearColor(),ye=K.getClearAlpha(),Fe=Ae.r,ke=Ae.g,De=Ae.b;xe?(u[0]=Fe,u[1]=ke,u[2]=De,u[3]=ye,U.clearBufferuiv(U.COLOR,0,u)):(p[0]=Fe,p[1]=ke,p[2]=De,p[3]=ye,U.clearBufferiv(U.COLOR,0,p))}else J|=U.COLOR_BUFFER_BIT}V&&(J|=U.DEPTH_BUFFER_BIT),$&&(J|=U.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),U.clear(J)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",q,!1),t.removeEventListener("webglcontextrestored",j,!1),t.removeEventListener("webglcontextcreationerror",he,!1),K.dispose(),de.dispose(),we.dispose(),Ce.dispose(),P.dispose(),b.dispose(),ae.dispose(),I.dispose(),N.dispose(),Y.dispose(),Z.dispose(),Z.removeEventListener("sessionstart",Qe),Z.removeEventListener("sessionend",ht),je.stop()};function q(w){w.preventDefault(),Oo("WebGLRenderer: Context Lost."),A=!0}function j(){Oo("WebGLRenderer: Context Restored."),A=!1;const w=dt.autoReset,V=ie.enabled,$=ie.autoUpdate,J=ie.needsUpdate,X=ie.type;W(),dt.autoReset=w,ie.enabled=V,ie.autoUpdate=$,ie.needsUpdate=J,ie.type=X}function he(w){wt("WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function ue(w){const V=w.target;V.removeEventListener("dispose",ue),Le(V)}function Le(w){Pe(w),Ce.remove(w)}function Pe(w){const V=Ce.get(w).programs;V!==void 0&&(V.forEach(function($){Y.releaseProgram($)}),w.isShaderMaterial&&Y.releaseShaderCache(w))}this.renderBufferDirect=function(w,V,$,J,X,pe){V===null&&(V=ut);const xe=X.isMesh&&X.matrixWorld.determinant()<0,Ae=Ln(w,V,$,J,X);ve.setMaterial(J,xe);let ye=$.index,Fe=1;if(J.wireframe===!0){if(ye=te.getWireframeAttribute($),ye===void 0)return;Fe=2}const ke=$.drawRange,De=$.attributes.position;let et=ke.start*Fe,mt=(ke.start+ke.count)*Fe;pe!==null&&(et=Math.max(et,pe.start*Fe),mt=Math.min(mt,(pe.start+pe.count)*Fe)),ye!==null?(et=Math.max(et,0),mt=Math.min(mt,ye.count)):De!=null&&(et=Math.max(et,0),mt=Math.min(mt,De.count));const Et=mt-et;if(Et<0||Et===1/0)return;I.setup(X,J,Ae,$,ye);let At,vt=me;if(ye!==null&&(At=G.get(ye),vt=le,vt.setIndex(At)),X.isMesh)J.wireframe===!0?(ve.setLineWidth(J.wireframeLinewidth*ft()),vt.setMode(U.LINES)):vt.setMode(U.TRIANGLES);else if(X.isLine){let Ue=J.linewidth;Ue===void 0&&(Ue=1),ve.setLineWidth(Ue*ft()),X.isLineSegments?vt.setMode(U.LINES):X.isLineLoop?vt.setMode(U.LINE_LOOP):vt.setMode(U.LINE_STRIP)}else X.isPoints?vt.setMode(U.POINTS):X.isSprite&&vt.setMode(U.TRIANGLES);if(X.isBatchedMesh)if(X._multiDrawInstances!==null)Cr("WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),vt.renderMultiDrawInstances(X._multiDrawStarts,X._multiDrawCounts,X._multiDrawCount,X._multiDrawInstances);else if(We.get("WEBGL_multi_draw"))vt.renderMultiDraw(X._multiDrawStarts,X._multiDrawCounts,X._multiDrawCount);else{const Ue=X._multiDrawStarts,St=X._multiDrawCounts,at=X._multiDrawCount,nn=ye?G.get(ye).bytesPerElement:1,Li=Ce.get(J).currentProgram.getUniforms();for(let rn=0;rn<at;rn++)Li.setValue(U,"_gl_DrawID",rn),vt.render(Ue[rn]/nn,St[rn])}else if(X.isInstancedMesh)vt.renderInstances(et,Et,X.count);else if($.isInstancedBufferGeometry){const Ue=$._maxInstanceCount!==void 0?$._maxInstanceCount:1/0,St=Math.min($.instanceCount,Ue);vt.renderInstances(et,Et,St)}else vt.render(et,Et)};function nt(w,V,$){w.transparent===!0&&w.side===xn&&w.forceSinglePass===!1?(w.side=en,w.needsUpdate=!0,qt(w,V,$),w.side=hi,w.needsUpdate=!0,qt(w,V,$),w.side=xn):qt(w,V,$)}this.compile=function(w,V,$=null){$===null&&($=w),T=we.get($),T.init(V),S.push(T),$.traverseVisible(function(X){X.isLight&&X.layers.test(V.layers)&&(T.pushLight(X),X.castShadow&&T.pushShadow(X))}),w!==$&&w.traverseVisible(function(X){X.isLight&&X.layers.test(V.layers)&&(T.pushLight(X),X.castShadow&&T.pushShadow(X))}),T.setupLights();const J=new Set;return w.traverse(function(X){if(!(X.isMesh||X.isPoints||X.isLine||X.isSprite))return;const pe=X.material;if(pe)if(Array.isArray(pe))for(let xe=0;xe<pe.length;xe++){const Ae=pe[xe];nt(Ae,$,X),J.add(Ae)}else nt(pe,$,X),J.add(pe)}),T=S.pop(),J},this.compileAsync=function(w,V,$=null){const J=this.compile(w,V,$);return new Promise(X=>{function pe(){if(J.forEach(function(xe){Ce.get(xe).currentProgram.isReady()&&J.delete(xe)}),J.size===0){X(w);return}setTimeout(pe,10)}We.get("KHR_parallel_shader_compile")!==null?pe():setTimeout(pe,10)})};let ct=null;function Pt(w){ct&&ct(w)}function Qe(){je.stop()}function ht(){je.start()}const je=new Tc;je.setAnimationLoop(Pt),typeof self<"u"&&je.setContext(self),this.setAnimationLoop=function(w){ct=w,Z.setAnimationLoop(w),w===null?je.stop():je.start()},Z.addEventListener("sessionstart",Qe),Z.addEventListener("sessionend",ht),this.render=function(w,V){if(V!==void 0&&V.isCamera!==!0){wt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(A===!0)return;if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),V.parent===null&&V.matrixWorldAutoUpdate===!0&&V.updateMatrixWorld(),Z.enabled===!0&&Z.isPresenting===!0&&(Z.cameraAutoUpdate===!0&&Z.updateCamera(V),V=Z.getCamera()),w.isScene===!0&&w.onBeforeRender(v,w,V,x),T=we.get(w,S.length),T.init(V),S.push(T),Ie.multiplyMatrices(V.projectionMatrix,V.matrixWorldInverse),ne.setFromProjectionMatrix(Ie,An,V.reversedDepth),_e=this.localClippingEnabled,se=Se.init(this.clippingPlanes,_e),R=de.get(w,y.length),R.init(),y.push(R),Z.enabled===!0&&Z.isPresenting===!0){const pe=v.xr.getDepthSensingMesh();pe!==null&&pt(pe,V,-1/0,v.sortObjects)}pt(w,V,0,v.sortObjects),R.finish(),v.sortObjects===!0&&R.sort(be,ze),He=Z.enabled===!1||Z.isPresenting===!1||Z.hasDepthSensing()===!1,He&&K.addToRenderList(R,w),this.info.render.frame++,se===!0&&Se.beginShadows();const $=T.state.shadowsArray;ie.render($,w,V),se===!0&&Se.endShadows(),this.info.autoReset===!0&&this.info.reset();const J=R.opaque,X=R.transmissive;if(T.setupLights(),V.isArrayCamera){const pe=V.cameras;if(X.length>0)for(let xe=0,Ae=pe.length;xe<Ae;xe++){const ye=pe[xe];Pi(J,X,w,ye)}He&&K.render(w);for(let xe=0,Ae=pe.length;xe<Ae;xe++){const ye=pe[xe];jn(R,w,ye,ye.viewport)}}else X.length>0&&Pi(J,X,w,V),He&&K.render(w),jn(R,w,V);x!==null&&E===0&&(oe.updateMultisampleRenderTarget(x),oe.updateRenderTargetMipmap(x)),w.isScene===!0&&w.onAfterRender(v,w,V),I.resetDefaultState(),C=-1,D=null,S.pop(),S.length>0?(T=S[S.length-1],se===!0&&Se.setGlobalState(v.clippingPlanes,T.state.camera)):T=null,y.pop(),y.length>0?R=y[y.length-1]:R=null};function pt(w,V,$,J){if(w.visible===!1)return;if(w.layers.test(V.layers)){if(w.isGroup)$=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(V);else if(w.isLight)T.pushLight(w),w.castShadow&&T.pushShadow(w);else if(w.isSprite){if(!w.frustumCulled||ne.intersectsSprite(w)){J&&Ye.setFromMatrixPosition(w.matrixWorld).applyMatrix4(Ie);const xe=ae.update(w),Ae=w.material;Ae.visible&&R.push(w,xe,Ae,$,Ye.z,null)}}else if((w.isMesh||w.isLine||w.isPoints)&&(!w.frustumCulled||ne.intersectsObject(w))){const xe=ae.update(w),Ae=w.material;if(J&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),Ye.copy(w.boundingSphere.center)):(xe.boundingSphere===null&&xe.computeBoundingSphere(),Ye.copy(xe.boundingSphere.center)),Ye.applyMatrix4(w.matrixWorld).applyMatrix4(Ie)),Array.isArray(Ae)){const ye=xe.groups;for(let Fe=0,ke=ye.length;Fe<ke;Fe++){const De=ye[Fe],et=Ae[De.materialIndex];et&&et.visible&&R.push(w,xe,et,$,Ye.z,De)}}else Ae.visible&&R.push(w,xe,Ae,$,Ye.z,null)}}const pe=w.children;for(let xe=0,Ae=pe.length;xe<Ae;xe++)pt(pe[xe],V,$,J)}function jn(w,V,$,J){const{opaque:X,transmissive:pe,transparent:xe}=w;T.setupLightsView($),se===!0&&Se.setGlobalState(v.clippingPlanes,$),J&&ve.viewport(L.copy(J)),X.length>0&&Sn(X,V,$),pe.length>0&&Sn(pe,V,$),xe.length>0&&Sn(xe,V,$),ve.buffers.depth.setTest(!0),ve.buffers.depth.setMask(!0),ve.buffers.color.setMask(!0),ve.setPolygonOffset(!1)}function Pi(w,V,$,J){if(($.isScene===!0?$.overrideMaterial:null)!==null)return;T.state.transmissionRenderTarget[J.id]===void 0&&(T.state.transmissionRenderTarget[J.id]=new Ci(1,1,{generateMipmaps:!0,type:We.has("EXT_color_buffer_half_float")||We.has("EXT_color_buffer_float")?er:Rn,minFilter:wi,samples:4,stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:ot.workingColorSpace}));const pe=T.state.transmissionRenderTarget[J.id],xe=J.viewport||L;pe.setSize(xe.z*v.transmissionResolutionScale,xe.w*v.transmissionResolutionScale);const Ae=v.getRenderTarget(),ye=v.getActiveCubeFace(),Fe=v.getActiveMipmapLevel();v.setRenderTarget(pe),v.getClearColor(F),Q=v.getClearAlpha(),Q<1&&v.setClearColor(16777215,.5),v.clear(),He&&K.render($);const ke=v.toneMapping;v.toneMapping=li;const De=J.viewport;if(J.viewport!==void 0&&(J.viewport=void 0),T.setupLightsView(J),se===!0&&Se.setGlobalState(v.clippingPlanes,J),Sn(w,$,J),oe.updateMultisampleRenderTarget(pe),oe.updateRenderTargetMipmap(pe),We.has("WEBGL_multisampled_render_to_texture")===!1){let et=!1;for(let mt=0,Et=V.length;mt<Et;mt++){const At=V[mt],{object:vt,geometry:Ue,material:St,group:at}=At;if(St.side===xn&&vt.layers.test(J.layers)){const nn=St.side;St.side=en,St.needsUpdate=!0,di(vt,$,J,Ue,St,at),St.side=nn,St.needsUpdate=!0,et=!0}}et===!0&&(oe.updateMultisampleRenderTarget(pe),oe.updateRenderTargetMipmap(pe))}v.setRenderTarget(Ae,ye,Fe),v.setClearColor(F,Q),De!==void 0&&(J.viewport=De),v.toneMapping=ke}function Sn(w,V,$){const J=V.isScene===!0?V.overrideMaterial:null;for(let X=0,pe=w.length;X<pe;X++){const xe=w[X],{object:Ae,geometry:ye,group:Fe}=xe;let ke=xe.material;ke.allowOverride===!0&&J!==null&&(ke=J),Ae.layers.test($.layers)&&di(Ae,V,$,ye,ke,Fe)}}function di(w,V,$,J,X,pe){w.onBeforeRender(v,V,$,J,X,pe),w.modelViewMatrix.multiplyMatrices($.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),X.onBeforeRender(v,V,$,J,w,pe),X.transparent===!0&&X.side===xn&&X.forceSinglePass===!1?(X.side=en,X.needsUpdate=!0,v.renderBufferDirect($,V,J,X,w,pe),X.side=hi,X.needsUpdate=!0,v.renderBufferDirect($,V,J,X,w,pe),X.side=xn):v.renderBufferDirect($,V,J,X,w,pe),w.onAfterRender(v,V,$,J,X,pe)}function qt(w,V,$){V.isScene!==!0&&(V=ut);const J=Ce.get(w),X=T.state.lights,pe=T.state.shadowsArray,xe=X.state.version,Ae=Y.getParameters(w,X.state,pe,V,$),ye=Y.getProgramCacheKey(Ae);let Fe=J.programs;J.environment=w.isMeshStandardMaterial?V.environment:null,J.fog=V.fog,J.envMap=(w.isMeshStandardMaterial?b:P).get(w.envMap||J.environment),J.envMapRotation=J.environment!==null&&w.envMap===null?V.environmentRotation:w.envMapRotation,Fe===void 0&&(w.addEventListener("dispose",ue),Fe=new Map,J.programs=Fe);let ke=Fe.get(ye);if(ke!==void 0){if(J.currentProgram===ke&&J.lightsStateVersion===xe)return jt(w,Ae),ke}else Ae.uniforms=Y.getUniforms(w),w.onBeforeCompile(Ae,v),ke=Y.acquireProgram(Ae,ye),Fe.set(ye,ke),J.uniforms=Ae.uniforms;const De=J.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(De.clippingPlanes=Se.uniform),jt(w,Ae),J.needsLights=Dn(w),J.lightsStateVersion=xe,J.needsLights&&(De.ambientLightColor.value=X.state.ambient,De.lightProbe.value=X.state.probe,De.directionalLights.value=X.state.directional,De.directionalLightShadows.value=X.state.directionalShadow,De.spotLights.value=X.state.spot,De.spotLightShadows.value=X.state.spotShadow,De.rectAreaLights.value=X.state.rectArea,De.ltc_1.value=X.state.rectAreaLTC1,De.ltc_2.value=X.state.rectAreaLTC2,De.pointLights.value=X.state.point,De.pointLightShadows.value=X.state.pointShadow,De.hemisphereLights.value=X.state.hemi,De.directionalShadowMap.value=X.state.directionalShadowMap,De.directionalShadowMatrix.value=X.state.directionalShadowMatrix,De.spotShadowMap.value=X.state.spotShadowMap,De.spotLightMatrix.value=X.state.spotLightMatrix,De.spotLightMap.value=X.state.spotLightMap,De.pointShadowMap.value=X.state.pointShadowMap,De.pointShadowMatrix.value=X.state.pointShadowMatrix),J.currentProgram=ke,J.uniformsList=null,ke}function Yt(w){if(w.uniformsList===null){const V=w.currentProgram.getUniforms();w.uniformsList=fs.seqWithValue(V.seq,w.uniforms)}return w.uniformsList}function jt(w,V){const $=Ce.get(w);$.outputColorSpace=V.outputColorSpace,$.batching=V.batching,$.batchingColor=V.batchingColor,$.instancing=V.instancing,$.instancingColor=V.instancingColor,$.instancingMorph=V.instancingMorph,$.skinning=V.skinning,$.morphTargets=V.morphTargets,$.morphNormals=V.morphNormals,$.morphColors=V.morphColors,$.morphTargetsCount=V.morphTargetsCount,$.numClippingPlanes=V.numClippingPlanes,$.numIntersection=V.numClipIntersection,$.vertexAlphas=V.vertexAlphas,$.vertexTangents=V.vertexTangents,$.toneMapping=V.toneMapping}function Ln(w,V,$,J,X){V.isScene!==!0&&(V=ut),oe.resetTextureUnits();const pe=V.fog,xe=J.isMeshStandardMaterial?V.environment:null,Ae=x===null?v.outputColorSpace:x.isXRRenderTarget===!0?x.texture.colorSpace:Ji,ye=(J.isMeshStandardMaterial?b:P).get(J.envMap||xe),Fe=J.vertexColors===!0&&!!$.attributes.color&&$.attributes.color.itemSize===4,ke=!!$.attributes.tangent&&(!!J.normalMap||J.anisotropy>0),De=!!$.morphAttributes.position,et=!!$.morphAttributes.normal,mt=!!$.morphAttributes.color;let Et=li;J.toneMapped&&(x===null||x.isXRRenderTarget===!0)&&(Et=v.toneMapping);const At=$.morphAttributes.position||$.morphAttributes.normal||$.morphAttributes.color,vt=At!==void 0?At.length:0,Ue=Ce.get(J),St=T.state.lights;if(se===!0&&(_e===!0||w!==D)){const Ht=w===D&&J.id===C;Se.setState(J,w,Ht)}let at=!1;J.version===Ue.__version?(Ue.needsLights&&Ue.lightsStateVersion!==St.state.version||Ue.outputColorSpace!==Ae||X.isBatchedMesh&&Ue.batching===!1||!X.isBatchedMesh&&Ue.batching===!0||X.isBatchedMesh&&Ue.batchingColor===!0&&X.colorTexture===null||X.isBatchedMesh&&Ue.batchingColor===!1&&X.colorTexture!==null||X.isInstancedMesh&&Ue.instancing===!1||!X.isInstancedMesh&&Ue.instancing===!0||X.isSkinnedMesh&&Ue.skinning===!1||!X.isSkinnedMesh&&Ue.skinning===!0||X.isInstancedMesh&&Ue.instancingColor===!0&&X.instanceColor===null||X.isInstancedMesh&&Ue.instancingColor===!1&&X.instanceColor!==null||X.isInstancedMesh&&Ue.instancingMorph===!0&&X.morphTexture===null||X.isInstancedMesh&&Ue.instancingMorph===!1&&X.morphTexture!==null||Ue.envMap!==ye||J.fog===!0&&Ue.fog!==pe||Ue.numClippingPlanes!==void 0&&(Ue.numClippingPlanes!==Se.numPlanes||Ue.numIntersection!==Se.numIntersection)||Ue.vertexAlphas!==Fe||Ue.vertexTangents!==ke||Ue.morphTargets!==De||Ue.morphNormals!==et||Ue.morphColors!==mt||Ue.toneMapping!==Et||Ue.morphTargetsCount!==vt)&&(at=!0):(at=!0,Ue.__version=J.version);let nn=Ue.currentProgram;at===!0&&(nn=qt(J,V,X));let Li=!1,rn=!1,ar=!1;const yt=nn.getUniforms(),Kt=Ue.uniforms;if(ve.useProgram(nn.program)&&(Li=!0,rn=!0,ar=!0),J.id!==C&&(C=J.id,rn=!0),Li||D!==w){ve.buffers.depth.getReversed()&&w.reversedDepth!==!0&&(w._reversedDepth=!0,w.updateProjectionMatrix()),yt.setValue(U,"projectionMatrix",w.projectionMatrix),yt.setValue(U,"viewMatrix",w.matrixWorldInverse);const Jt=yt.map.cameraPosition;Jt!==void 0&&Jt.setValue(U,Re.setFromMatrixPosition(w.matrixWorld)),tt.logarithmicDepthBuffer&&yt.setValue(U,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),(J.isMeshPhongMaterial||J.isMeshToonMaterial||J.isMeshLambertMaterial||J.isMeshBasicMaterial||J.isMeshStandardMaterial||J.isShaderMaterial)&&yt.setValue(U,"isOrthographic",w.isOrthographicCamera===!0),D!==w&&(D=w,rn=!0,ar=!0)}if(X.isSkinnedMesh){yt.setOptional(U,X,"bindMatrix"),yt.setOptional(U,X,"bindMatrixInverse");const Ht=X.skeleton;Ht&&(Ht.boneTexture===null&&Ht.computeBoneTexture(),yt.setValue(U,"boneTexture",Ht.boneTexture,oe))}X.isBatchedMesh&&(yt.setOptional(U,X,"batchingTexture"),yt.setValue(U,"batchingTexture",X._matricesTexture,oe),yt.setOptional(U,X,"batchingIdTexture"),yt.setValue(U,"batchingIdTexture",X._indirectTexture,oe),yt.setOptional(U,X,"batchingColorTexture"),X._colorsTexture!==null&&yt.setValue(U,"batchingColorTexture",X._colorsTexture,oe));const hn=$.morphAttributes;if((hn.position!==void 0||hn.normal!==void 0||hn.color!==void 0)&&fe.update(X,$,nn),(rn||Ue.receiveShadow!==X.receiveShadow)&&(Ue.receiveShadow=X.receiveShadow,yt.setValue(U,"receiveShadow",X.receiveShadow)),J.isMeshGouraudMaterial&&J.envMap!==null&&(Kt.envMap.value=ye,Kt.flipEnvMap.value=ye.isCubeTexture&&ye.isRenderTargetTexture===!1?-1:1),J.isMeshStandardMaterial&&J.envMap===null&&V.environment!==null&&(Kt.envMapIntensity.value=V.environmentIntensity),Kt.dfgLUT!==void 0&&(Kt.dfgLUT.value=fm()),rn&&(yt.setValue(U,"toneMappingExposure",v.toneMappingExposure),Ue.needsLights&&$t(Kt,ar),pe&&J.fog===!0&&Te.refreshFogUniforms(Kt,pe),Te.refreshMaterialUniforms(Kt,J,re,ee,T.state.transmissionRenderTarget[w.id]),fs.upload(U,Yt(Ue),Kt,oe)),J.isShaderMaterial&&J.uniformsNeedUpdate===!0&&(fs.upload(U,Yt(Ue),Kt,oe),J.uniformsNeedUpdate=!1),J.isSpriteMaterial&&yt.setValue(U,"center",X.center),yt.setValue(U,"modelViewMatrix",X.modelViewMatrix),yt.setValue(U,"normalMatrix",X.normalMatrix),yt.setValue(U,"modelMatrix",X.matrixWorld),J.isShaderMaterial||J.isRawShaderMaterial){const Ht=J.uniformsGroups;for(let Jt=0,As=Ht.length;Jt<As;Jt++){const pi=Ht[Jt];N.update(pi,nn),N.bind(pi,nn)}}return nn}function $t(w,V){w.ambientLightColor.needsUpdate=V,w.lightProbe.needsUpdate=V,w.directionalLights.needsUpdate=V,w.directionalLightShadows.needsUpdate=V,w.pointLights.needsUpdate=V,w.pointLightShadows.needsUpdate=V,w.spotLights.needsUpdate=V,w.spotLightShadows.needsUpdate=V,w.rectAreaLights.needsUpdate=V,w.hemisphereLights.needsUpdate=V}function Dn(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return g},this.getActiveMipmapLevel=function(){return E},this.getRenderTarget=function(){return x},this.setRenderTargetTextures=function(w,V,$){const J=Ce.get(w);J.__autoAllocateDepthBuffer=w.resolveDepthBuffer===!1,J.__autoAllocateDepthBuffer===!1&&(J.__useRenderToTexture=!1),Ce.get(w.texture).__webglTexture=V,Ce.get(w.depthTexture).__webglTexture=J.__autoAllocateDepthBuffer?void 0:$,J.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(w,V){const $=Ce.get(w);$.__webglFramebuffer=V,$.__useDefaultFramebuffer=V===void 0};const ys=U.createFramebuffer();this.setRenderTarget=function(w,V=0,$=0){x=w,g=V,E=$;let J=!0,X=null,pe=!1,xe=!1;if(w){const ye=Ce.get(w);if(ye.__useDefaultFramebuffer!==void 0)ve.bindFramebuffer(U.FRAMEBUFFER,null),J=!1;else if(ye.__webglFramebuffer===void 0)oe.setupRenderTarget(w);else if(ye.__hasExternalTextures)oe.rebindTextures(w,Ce.get(w.texture).__webglTexture,Ce.get(w.depthTexture).__webglTexture);else if(w.depthBuffer){const De=w.depthTexture;if(ye.__boundDepthTexture!==De){if(De!==null&&Ce.has(De)&&(w.width!==De.image.width||w.height!==De.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");oe.setupDepthRenderbuffer(w)}}const Fe=w.texture;(Fe.isData3DTexture||Fe.isDataArrayTexture||Fe.isCompressedArrayTexture)&&(xe=!0);const ke=Ce.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray(ke[V])?X=ke[V][$]:X=ke[V],pe=!0):w.samples>0&&oe.useMultisampledRTT(w)===!1?X=Ce.get(w).__webglMultisampledFramebuffer:Array.isArray(ke)?X=ke[$]:X=ke,L.copy(w.viewport),k.copy(w.scissor),H=w.scissorTest}else L.copy(Je).multiplyScalar(re).floor(),k.copy(st).multiplyScalar(re).floor(),H=lt;if($!==0&&(X=ys),ve.bindFramebuffer(U.FRAMEBUFFER,X)&&J&&ve.drawBuffers(w,X),ve.viewport(L),ve.scissor(k),ve.setScissorTest(H),pe){const ye=Ce.get(w.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_CUBE_MAP_POSITIVE_X+V,ye.__webglTexture,$)}else if(xe){const ye=V;for(let Fe=0;Fe<w.textures.length;Fe++){const ke=Ce.get(w.textures[Fe]);U.framebufferTextureLayer(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0+Fe,ke.__webglTexture,$,ye)}}else if(w!==null&&$!==0){const ye=Ce.get(w.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,ye.__webglTexture,$)}C=-1},this.readRenderTargetPixels=function(w,V,$,J,X,pe,xe,Ae=0){if(!(w&&w.isWebGLRenderTarget)){wt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ye=Ce.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&xe!==void 0&&(ye=ye[xe]),ye){ve.bindFramebuffer(U.FRAMEBUFFER,ye);try{const Fe=w.textures[Ae],ke=Fe.format,De=Fe.type;if(!tt.textureFormatReadable(ke)){wt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!tt.textureTypeReadable(De)){wt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}V>=0&&V<=w.width-J&&$>=0&&$<=w.height-X&&(w.textures.length>1&&U.readBuffer(U.COLOR_ATTACHMENT0+Ae),U.readPixels(V,$,J,X,Me.convert(ke),Me.convert(De),pe))}finally{const Fe=x!==null?Ce.get(x).__webglFramebuffer:null;ve.bindFramebuffer(U.FRAMEBUFFER,Fe)}}},this.readRenderTargetPixelsAsync=async function(w,V,$,J,X,pe,xe,Ae=0){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ye=Ce.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&xe!==void 0&&(ye=ye[xe]),ye)if(V>=0&&V<=w.width-J&&$>=0&&$<=w.height-X){ve.bindFramebuffer(U.FRAMEBUFFER,ye);const Fe=w.textures[Ae],ke=Fe.format,De=Fe.type;if(!tt.textureFormatReadable(ke))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!tt.textureTypeReadable(De))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const et=U.createBuffer();U.bindBuffer(U.PIXEL_PACK_BUFFER,et),U.bufferData(U.PIXEL_PACK_BUFFER,pe.byteLength,U.STREAM_READ),w.textures.length>1&&U.readBuffer(U.COLOR_ATTACHMENT0+Ae),U.readPixels(V,$,J,X,Me.convert(ke),Me.convert(De),0);const mt=x!==null?Ce.get(x).__webglFramebuffer:null;ve.bindFramebuffer(U.FRAMEBUFFER,mt);const Et=U.fenceSync(U.SYNC_GPU_COMMANDS_COMPLETE,0);return U.flush(),await wh(U,Et,4),U.bindBuffer(U.PIXEL_PACK_BUFFER,et),U.getBufferSubData(U.PIXEL_PACK_BUFFER,0,pe),U.deleteBuffer(et),U.deleteSync(Et),pe}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(w,V=null,$=0){const J=Math.pow(2,-$),X=Math.floor(w.image.width*J),pe=Math.floor(w.image.height*J),xe=V!==null?V.x:0,Ae=V!==null?V.y:0;oe.setTexture2D(w,0),U.copyTexSubImage2D(U.TEXTURE_2D,$,0,0,xe,Ae,X,pe),ve.unbindTexture()};const Ts=U.createFramebuffer(),Es=U.createFramebuffer();this.copyTextureToTexture=function(w,V,$=null,J=null,X=0,pe=null){pe===null&&(X!==0?(Cr("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),pe=X,X=0):pe=0);let xe,Ae,ye,Fe,ke,De,et,mt,Et;const At=w.isCompressedTexture?w.mipmaps[pe]:w.image;if($!==null)xe=$.max.x-$.min.x,Ae=$.max.y-$.min.y,ye=$.isBox3?$.max.z-$.min.z:1,Fe=$.min.x,ke=$.min.y,De=$.isBox3?$.min.z:0;else{const hn=Math.pow(2,-X);xe=Math.floor(At.width*hn),Ae=Math.floor(At.height*hn),w.isDataArrayTexture?ye=At.depth:w.isData3DTexture?ye=Math.floor(At.depth*hn):ye=1,Fe=0,ke=0,De=0}J!==null?(et=J.x,mt=J.y,Et=J.z):(et=0,mt=0,Et=0);const vt=Me.convert(V.format),Ue=Me.convert(V.type);let St;V.isData3DTexture?(oe.setTexture3D(V,0),St=U.TEXTURE_3D):V.isDataArrayTexture||V.isCompressedArrayTexture?(oe.setTexture2DArray(V,0),St=U.TEXTURE_2D_ARRAY):(oe.setTexture2D(V,0),St=U.TEXTURE_2D),U.pixelStorei(U.UNPACK_FLIP_Y_WEBGL,V.flipY),U.pixelStorei(U.UNPACK_PREMULTIPLY_ALPHA_WEBGL,V.premultiplyAlpha),U.pixelStorei(U.UNPACK_ALIGNMENT,V.unpackAlignment);const at=U.getParameter(U.UNPACK_ROW_LENGTH),nn=U.getParameter(U.UNPACK_IMAGE_HEIGHT),Li=U.getParameter(U.UNPACK_SKIP_PIXELS),rn=U.getParameter(U.UNPACK_SKIP_ROWS),ar=U.getParameter(U.UNPACK_SKIP_IMAGES);U.pixelStorei(U.UNPACK_ROW_LENGTH,At.width),U.pixelStorei(U.UNPACK_IMAGE_HEIGHT,At.height),U.pixelStorei(U.UNPACK_SKIP_PIXELS,Fe),U.pixelStorei(U.UNPACK_SKIP_ROWS,ke),U.pixelStorei(U.UNPACK_SKIP_IMAGES,De);const yt=w.isDataArrayTexture||w.isData3DTexture,Kt=V.isDataArrayTexture||V.isData3DTexture;if(w.isDepthTexture){const hn=Ce.get(w),Ht=Ce.get(V),Jt=Ce.get(hn.__renderTarget),As=Ce.get(Ht.__renderTarget);ve.bindFramebuffer(U.READ_FRAMEBUFFER,Jt.__webglFramebuffer),ve.bindFramebuffer(U.DRAW_FRAMEBUFFER,As.__webglFramebuffer);for(let pi=0;pi<ye;pi++)yt&&(U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Ce.get(w).__webglTexture,X,De+pi),U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Ce.get(V).__webglTexture,pe,Et+pi)),U.blitFramebuffer(Fe,ke,xe,Ae,et,mt,xe,Ae,U.DEPTH_BUFFER_BIT,U.NEAREST);ve.bindFramebuffer(U.READ_FRAMEBUFFER,null),ve.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else if(X!==0||w.isRenderTargetTexture||Ce.has(w)){const hn=Ce.get(w),Ht=Ce.get(V);ve.bindFramebuffer(U.READ_FRAMEBUFFER,Ts),ve.bindFramebuffer(U.DRAW_FRAMEBUFFER,Es);for(let Jt=0;Jt<ye;Jt++)yt?U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,hn.__webglTexture,X,De+Jt):U.framebufferTexture2D(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,hn.__webglTexture,X),Kt?U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Ht.__webglTexture,pe,Et+Jt):U.framebufferTexture2D(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,Ht.__webglTexture,pe),X!==0?U.blitFramebuffer(Fe,ke,xe,Ae,et,mt,xe,Ae,U.COLOR_BUFFER_BIT,U.NEAREST):Kt?U.copyTexSubImage3D(St,pe,et,mt,Et+Jt,Fe,ke,xe,Ae):U.copyTexSubImage2D(St,pe,et,mt,Fe,ke,xe,Ae);ve.bindFramebuffer(U.READ_FRAMEBUFFER,null),ve.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else Kt?w.isDataTexture||w.isData3DTexture?U.texSubImage3D(St,pe,et,mt,Et,xe,Ae,ye,vt,Ue,At.data):V.isCompressedArrayTexture?U.compressedTexSubImage3D(St,pe,et,mt,Et,xe,Ae,ye,vt,At.data):U.texSubImage3D(St,pe,et,mt,Et,xe,Ae,ye,vt,Ue,At):w.isDataTexture?U.texSubImage2D(U.TEXTURE_2D,pe,et,mt,xe,Ae,vt,Ue,At.data):w.isCompressedTexture?U.compressedTexSubImage2D(U.TEXTURE_2D,pe,et,mt,At.width,At.height,vt,At.data):U.texSubImage2D(U.TEXTURE_2D,pe,et,mt,xe,Ae,vt,Ue,At);U.pixelStorei(U.UNPACK_ROW_LENGTH,at),U.pixelStorei(U.UNPACK_IMAGE_HEIGHT,nn),U.pixelStorei(U.UNPACK_SKIP_PIXELS,Li),U.pixelStorei(U.UNPACK_SKIP_ROWS,rn),U.pixelStorei(U.UNPACK_SKIP_IMAGES,ar),pe===0&&V.generateMipmaps&&U.generateMipmap(St),ve.unbindTexture()},this.initRenderTarget=function(w){Ce.get(w).__webglFramebuffer===void 0&&oe.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?oe.setTextureCube(w,0):w.isData3DTexture?oe.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?oe.setTexture2DArray(w,0):oe.setTexture2D(w,0),ve.unbindTexture()},this.resetState=function(){g=0,E=0,x=null,ve.reset(),I.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return An}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=ot._getDrawingBufferColorSpace(e),t.unpackColorSpace=ot._getUnpackColorSpace()}}let Oe=96;function dm(n){Oe=n}const Ee={ink:"#4b4338",cream:"#f4eedd",mountain:"#bdb5a1",far:"#c3b9a3",mid:"#b0a690",river:["#b7ccc6","#9dbab6","#85a8a7","#6e9596"],glass:"#f2deac",glassDark:"#5b5246",iron:"#3d352c",wood:"#b08a5a",signBlue:"#2a5a96"},Dl=["#a9573f","#bb6c4c","#94503c","#a79f90","#bdb39e","#c4824f","#8a6b55","#6f8b84","#b9a26a","#9a5e4a"],es=["#3f6b5b","#2f4f6e","#8e3b2f","#4b4338","#6b5a3c"],ts=["#c8643b","#d98b3a","#b54a32","#d2a03f","#8f9a5b","#c4552f"];function Ct(n){let e=Math.max(1,Math.floor(n*9973)%2147483647);return()=>(e=e*16807%2147483647)/2147483647}let Mi;function pm(){if(Mi)return Mi;Mi=document.createElement("canvas"),Mi.width=Mi.height=128;const n=Mi.getContext("2d"),e=n.createImageData(128,128),t=Ct(3);for(let i=0;i<e.data.length;i+=4){const r=200+t()*55;e.data[i]=e.data[i+1]=e.data[i+2]=r,e.data[i+3]=255}return n.putImageData(e,0,0),Mi}function rt(n,e,t,{grainy:i=!0,res:r=1}={}){const s=Oe*r,a=document.createElement("canvas");a.width=Math.max(2,Math.ceil(n*s)),a.height=Math.max(2,Math.ceil(e*s));const o=a.getContext("2d");return o.scale(s,s),t(o),i&&(o.setTransform(1,0,0,1,0,0),o.globalCompositeOperation="source-atop",o.globalAlpha=.08,o.fillStyle=o.createPattern(pm(),"repeat"),o.fillRect(0,0,a.width,a.height),o.globalCompositeOperation="source-over",o.globalAlpha=1),{canvas:a,w:n,h:e}}const z=(n,e,t,i,r,s)=>{n.fillStyle=s,n.fillRect(e,t,i,r)},Sr=(n,e)=>{n.save(),n.globalCompositeOperation="destination-out",e(),n.restore()};function Xe(n,e){const t=parseInt(n.slice(1),16),i=r=>Math.max(0,Math.min(255,Math.round(r*(1+e))));return`rgb(${i(t>>16)}, ${i(t>>8&255)}, ${i(t&255)})`}const Il=["#3f6b5b","#8e3b2f","#2f4f6e","#b5853a"],mm={Ivirtivik:"#4f86b5"};function gm(n,e=null,t="board"){const i=Ct(n),r=i()<.55?3:2,s=5.2+i()*1.8,a=1.85,o=.5,c=.55,l=Dl[Math.floor(i()*Dl.length)],h=i()<.5,f=i()<.4,m=es[Math.floor(i()*es.length)],d=["cornice","mansard","parapet","brackets"][Math.floor(i()*4)],_=!e&&r>=2&&i()<.35,M=i()<.35,u=i()<.6?Ee.iron:["#3f6b5b","#2f4f6e","#e9e4d8","#8e3b2f"][Math.floor(i()*4)],p=i()<.5?Xe(l,.35):"#e4dccb",R=d==="mansard"?1.15:d==="parapet"?.5:0,T=o+r*a+c+.2+R,y=T-o-r*a,S=[],v=[];return{...rt(s,T,g=>{if(z(g,0,y,s,T-y,l),l!=="#a79f90"&&l!=="#bdb39e"){g.fillStyle="rgba(40, 25, 15, .07)";for(let x=y+.12;x<T-o;x+=.17)g.fillRect(0,x,s,.015)}else{g.fillStyle="rgba(60, 55, 45, .12)";for(let x=y+.3;x<T-o;x+=.46){g.fillRect(0,x,s,.02);for(let C=x*7%.9;C<s;C+=.9)g.fillRect(C,x-.46,.02,.46)}}if(z(g,0,T-o,s,o,Xe(l,-.2)),d==="mansard"){const x=y-c-R;g.fillStyle="#5d6168",g.beginPath(),g.moveTo(-.05,y-c+.05),g.lineTo(.35,x),g.lineTo(s-.35,x),g.lineTo(s+.05,y-c+.05),g.closePath(),g.fill(),g.fillStyle="rgba(255, 255, 255, .08)";for(let C=x+.15;C<y-c;C+=.16)g.fillRect(.2,C,s-.4,.03);z(g,.3,x-.08,s-.6,.1,"#43464c");for(const C of[s*.25,s*.68])g.fillStyle=p,g.beginPath(),g.moveTo(C-.42,x+.98),g.lineTo(C-.42,x+.45),g.lineTo(C,x+.12),g.lineTo(C+.42,x+.45),g.lineTo(C+.42,x+.98),g.closePath(),g.fill(),z(g,C-.26,x+.48,.52,.45,i()<.6?Ee.glass:Ee.glassDark),S.push([C-.26,x+.48,.52,.45,!1]),z(g,C-.02,x+.48,.04,.45,p)}else if(d==="parapet"){const x=y-c-R;g.fillStyle=Xe(l,-.08),g.beginPath(),g.moveTo(0,y-c+.02),g.lineTo(0,x+.3),g.lineTo(s*.3,x+.3),g.lineTo(s*.3,x),g.lineTo(s*.7,x),g.lineTo(s*.7,x+.3),g.lineTo(s,x+.3),g.lineTo(s,y-c+.02),g.closePath(),g.fill(),z(g,s*.34,x+.1,s*.32,.26,p),z(g,s*.4,x+.21,s*.2,.03,"rgba(60, 45, 35, .45)"),z(g,-.04,x-.04,s*.3+.04,.08,Xe(l,-.4)),z(g,s*.7,x+.26,s*.3+.04,.08,Xe(l,-.4)),z(g,s*.3-.04,x-.06,s*.4+.08,.08,Xe(l,-.4))}if(d==="brackets"){const x=y-c,C=["#5c4a3a","#3f6b5b","#2f4f6e","#6e3b30"][Math.floor(i()*4)];z(g,-.15,x,s+.3,.2,C),z(g,-.1,x+.2,s+.2,.18,Xe(C,.15));for(let D=.1;D<s-.1;D+=.55)g.fillStyle=C,g.beginPath(),g.moveTo(D,x+.2),g.lineTo(D+.2,x+.2),g.lineTo(D+.16,x+.55),g.quadraticCurveTo(D+.08,x+.62,D+.04,x+.5),g.closePath(),g.fill();z(g,-.1,x+.38,s+.2,.05,Xe(C,-.2))}else{z(g,-.1,y-c,s+.2,c,Xe(l,-.45));for(let x=.15;x<s-.1;x+=.36)z(g,x,y-.16,.18,.16,Xe(l,-.25));z(g,-.1,y-c,s+.2,.06,"rgba(255, 250, 235, .12)")}const E=s/3;_&&(z(g,E+.08,y+.15,E-.16,(r-1)*a-.1,p),z(g,E+.08,y+.15,.12,(r-1)*a-.1,"rgba(0, 0, 0, .08)"));for(let x=0;x<r;x++){const C=y+x*a+.35;for(let D=0;D<3;D++){if(e&&x===r-1)continue;const L=x===r-1&&D===(h?0:2),k=x===r-2&&D===(h?0:2),H=_&&D===1&&x<r-1,F=D*E+E*(H?.18:.28),Q=E*(H?.64:.44),O=L||k?a-.35:a*.55;z(g,F-.08,C-.14,Q+.16,.14,p);const ee=i()<.5;if(g.fillStyle=L||k?m:ee?Ee.glass:Ee.glassDark,f&&!L&&!k&&!H?(g.beginPath(),g.moveTo(F,C+O),g.lineTo(F,C+Q/2),g.arc(F+Q/2,C+Q/2,Q/2,Math.PI,0),g.lineTo(F+Q,C+O),g.closePath(),g.fill()):g.fillRect(F,C,Q,O),L||k)z(g,F+.06,C+.06,Q-.12,.22,Ee.glass),z(g,F+Q-.12,C+O*.55,.05,.05,"#d9c27e");else if(S.push([F,C,Q,O,f&&!H]),z(g,F+Q/2-.03,C+.05,.06,O-.05,Ee.cream),z(g,F,C+O*.45,Q,.05,Ee.cream),H&&(z(g,F+Q*.22,C+.05,.04,O-.05,Ee.cream),z(g,F+Q*.74,C+.05,.04,O-.05,Ee.cream)),z(g,F-.06,C+O,Q+.12,.07,p),M&&x<r-1&&i()<.6){z(g,F,C+O+.07,Q,.14,"#7a5a3a");for(let re=0;re<6;re++)g.fillStyle=["#c0392f","#e0b33c","#d97a9a","#f1e6c8","#6f8b4f"][Math.floor(i()*5)],g.beginPath(),g.arc(F+.06+re/5*(Q-.12),C+O+.04,.06,0,Math.PI*2),g.fill()}}if(x<r-1){const D=y+(x+1)*a;z(g,.05,D-.06,s-.1,.12,Ee.iron),z(g,.05,D-.75,s-.1,.06,u);for(let L=.1;L<s-.1;L+=.18)z(g,L,D-.75,.035,.7,u);u!==Ee.iron&&z(g,.05,D-.4,s-.1,.03,u)}}if(e){const x=y+(r-1)*a,C=mm[e]??Il[Math.floor(i()*Il.length)],D=(O,ee,re,be,ze,Je,st="center")=>{g.save(),g.setTransform(1,0,0,1,0,0),g.fillStyle=Je,g.textAlign=st,g.textBaseline="middle",g.font=ze.replace("{s}",`${be*Oe}px`),g.fillText(O,ee*Oe,re*Oe),g.restore()},L="italic 500 {s} 'Atlas Water Italic', Georgia, serif",k="{s} 'IM Fell English', Georgia, serif",H="bold {s} Helvetica, Arial, sans-serif";let F;if(t==="board"){const O=x+.12;z(g,.25,O,s-.5,.42,Xe(l,-.5)),z(g,.3,O+.04,s-.6,.02,"rgba(241, 230, 200, .35)"),D(e,s/2,O+.23,.3,L,"#f1e6c8");const ee=O+.5;for(let re=.2,be=0;re<s-.2;re+=.42,be++)g.fillStyle=be%2?Ee.cream:C,g.beginPath(),g.moveTo(re,ee),g.lineTo(re+.42,ee),g.lineTo(re+.46,ee+.42),g.arc(re+.25,ee+.42,.21,0,Math.PI),g.closePath(),g.fill();F=ee+.62}else if(t==="blade"){z(g,.2,x+.18,s-.4,.1,Xe(l,-.3));const O=h?s-.25:1.85;z(g,O-.04,x+.05,.06,.45,Ee.iron),g.strokeStyle=Ee.iron,g.lineWidth=.04,g.beginPath(),g.moveTo(O,x+.12),g.lineTo(O-1.6,x+.12),g.moveTo(O,x+.45),g.quadraticCurveTo(O-.6,x+.42,O-1.3,x+.13),g.stroke(),g.beginPath(),g.arc(O-.42,x+.27,.09,0,Math.PI*2),g.stroke(),g.lineWidth=.022,g.beginPath(),g.moveTo(O-1.5,x+.12),g.lineTo(O-1.5,x+.26),g.moveTo(O-.3,x+.12),g.lineTo(O-.3,x+.26),g.stroke();const ee=1.6,re=O-1.7,be=x+.26;g.fillStyle=C,g.beginPath(),g.roundRect(re,be,ee,.72,.12),g.fill(),g.fillStyle="#f3ead2",g.beginPath(),g.roundRect(re+.07,be+.07,ee-.14,.58,.08),g.fill(),g.strokeStyle=C,g.lineWidth=.015,g.beginPath(),g.roundRect(re+.12,be+.12,ee-.24,.48,.05),g.stroke(),D(e,re+ee/2,be+.37,Math.min(.27,2.6/Math.max(7,e.length)*.42),k,"#3b3127"),z(g,.3,x+.95,s-.6,.08,C),F=x+1.1}else if(t==="neon"){const O=x+.1,ee=["#ff7aa8","#5fe0d0","#ffd35a"][Math.floor(i()*3)];z(g,.35,O,s-.7,.58,"#2b2724"),g.save(),g.setTransform(1,0,0,1,0,0),g.font=`italic 500 ${.36*Oe}px 'Atlas Water Italic', Georgia, serif`,g.textAlign="center",g.textBaseline="middle",g.strokeStyle=ee,g.globalAlpha=.35,g.lineWidth=.08*Oe,g.strokeText(e,s/2*Oe,(O+.3)*Oe),g.globalAlpha=1,g.fillStyle=ee,g.fillText(e,s/2*Oe,(O+.3)*Oe),g.restore(),v.push([.35,O,s-.7,.58,e,ee]),z(g,.25,O+.66,s-.5,.06,Ee.iron),F=O+.82}else if(t==="valance"){const O=x+.2;g.fillStyle=C,g.beginPath(),g.moveTo(.15,O+.55),g.lineTo(.45,O),g.lineTo(s-.45,O),g.lineTo(s-.15,O+.55),g.closePath(),g.fill(),g.fillStyle="rgba(255, 255, 255, .12)";for(let ee=.5;ee<s-.5;ee+=.5)g.fillRect(ee,O+.02,.22,.5);z(g,.15,O+.55,s-.3,.32,Xe(C,-.12)),D(e.toUpperCase(),s/2,O+.72,.19,H,"#f6efdc"),F=O+1}else z(g,.25,x+.15,s-.5,.28,"#4a3a2c"),z(g,.25,x+.43,s-.5,.06,"#c9a24a"),F=x+.6;const Q=T-o-F-.05;S.push([.35,F,s*.55,Q,!1]),z(g,.3,F-.05,s*.55+.1,Q+.05,Xe(l,-.35)),z(g,.35,F,s*.55,Q,t==="glass"?"#4f4034":Ee.glass),t==="glass"&&z(g,.35,F+Q*.55,s*.55,Q*.45,"#8a6e4e");for(let O=.45;O<.35+s*.55-.2;O+=.22)z(g,O,F+Q-.3-i()*.15,.14,.3,["#b5853a","#8e3b2f","#6f8b84","#d9c27e"][Math.floor(i()*4)]);if(t==="glass"){g.save(),g.setTransform(1,0,0,1,0,0),g.font=`600 ${.3*Oe}px 'IM Fell English', Georgia, serif`,g.textAlign="center",g.textBaseline="middle",g.fillStyle="#e0bd5c",g.strokeStyle="#7a5a22",g.lineWidth=.025*Oe;const O=(.35+s*.275)*Oe,ee=(F+.4)*Oe;g.strokeText(e,O,ee),g.fillText(e,O,ee),g.restore(),z(g,.5,F+.62,s*.55-.3,.02,"#c9a24a")}else z(g,.35+s*.275-.03,F,.06,Q,Ee.cream);z(g,s*.68,F-.1,s*.2,Q+.1,es[Math.floor(i()*es.length)]),z(g,s*.7,F,s*.16,Q*.45,Ee.glass),z(g,s*.68+s*.16,F+Q*.6,.04,.04,"#d9c27e")}if(r>=2){const x=y+(r-1)*a,C=T-.02,D=h?.1:s-.1,L=h?1:-1,k=Math.min(s*.42,2.4);g.fillStyle=Ee.iron;const H=9;for(let F=0;F<H;F++){const Q=F/H,O=D+L*k*(1-(1-Q)**1.6),ee=x+(C-x)*Q;g.fillRect(Math.min(O,O+L*.42),ee,.42,.07)}g.strokeStyle=Ee.iron,g.lineCap="round",g.lineWidth=.07;for(const F of[0,-.75]){g.beginPath();for(let Q=0;Q<=20;Q++){const O=Q/20,ee=D+L*(k*(1-(1-O)**1.6)+.42),re=x+(C-x)*O+F;Q?g.lineTo(ee,re):g.moveTo(ee,re)}g.stroke()}g.lineWidth=.035;for(let F=1;F<20;F+=2){const Q=F/20,O=D+L*(k*(1-(1-Q)**1.6)+.42),ee=x+(C-x)*Q;g.beginPath(),g.moveTo(O,ee),g.lineTo(O,ee-.75),g.stroke()}}}),floors:r,floorH:a,base:o,top:y,stairsLeft:h,shop:e,windows:S,neon:v,roof:T-(y-c-R)}}const Ul=["maple","maple","birch","spruce","poplar","linden"];function ns(n,e,t,i,r,s,a,o,c){const l=[];for(let M=0;M<a;M++){const u=e()*Math.PI*2,p=Math.sqrt(e());l.push([t+Math.cos(u)*p*r*.62,i+Math.sin(u)*p*s*.62,Math.min(r,s)*(.42+e()*.22)])}const h=n.getTransform(),f=n.canvas.width/h.a;n.canvas.height/h.d;const m=.04;let d=1;for(const[M,u,p]of l){const R=p+.1;M+R>f-m&&(d=Math.min(d,(f-m-t)/(M-t+R))),M-R<m&&(d=Math.min(d,(t-m)/(t-M+R))),u-R<m&&(d=Math.min(d,(i-m)/(i-u+R)))}if(d<1)for(const M of l)M[0]=t+(M[0]-t)*d,M[1]=i+(M[1]-i)*d,M[2]*=d;const _=(M,u,p,R)=>{n.fillStyle=R,n.beginPath();for(const[T,y,S]of l)n.moveTo(T+M+S+p,y+u),n.arc(T+M,y+u,S+p,0,Math.PI*2);n.fill()};_(-.06,.08,0,Xe(o,-.28)),_(0,0,0,o),n.save(),n.beginPath();for(const[M,u,p]of l)n.moveTo(M+p,u),n.arc(M,u,p,0,Math.PI*2);n.clip(),_(.1,-.12,-.12,Xe(o,.16)),n.restore()}function oa(n,e=4.2,t=null){const i=Ct(n);t??(t=Ul[Math.floor(i()*Ul.length)]);const r=e*(t==="poplar"?.5:t==="spruce"?.6:.74);return rt(r,e,s=>{const a=r/2;if(t==="birch"){s.fillStyle="#eee8dc",s.beginPath(),s.moveTo(a-.09,e),s.lineTo(a-.05,e*.3),s.lineTo(a+.05,e*.3),s.lineTo(a+.09,e),s.fill(),s.strokeStyle="#eee8dc",s.lineWidth=.05,s.lineCap="round",s.beginPath(),s.moveTo(a,e*.55),s.lineTo(a+.35,e*.35),s.moveTo(a,e*.45),s.lineTo(a-.3,e*.28),s.stroke(),s.fillStyle="#2d2a26";for(let o=e*.35;o<e-.1;o+=.22+i()*.2)s.fillRect(a-.07+i()*.04,o,.06+i()*.05,.03)}else{s.fillStyle="#5b4a3a";const o=t==="spruce"?.1:.12;s.beginPath(),s.moveTo(a-o,e),s.lineTo(a-o/2,e*.45),s.lineTo(a+o/2,e*.45),s.lineTo(a+o,e),s.fill(),t!=="spruce"&&t!=="poplar"&&(s.strokeStyle="#5b4a3a",s.lineWidth=.06,s.lineCap="round",s.beginPath(),s.moveTo(a,e*.6),s.lineTo(a+.4,e*.42),s.moveTo(a,e*.55),s.lineTo(a-.38,e*.4),s.stroke())}if(t==="spruce"){const o="#3f5a45";for(let c=0;c<6;c++){const l=e*.04+c*e*.13,h=.25+c*(r*.08);s.fillStyle=Xe(o,-.15),s.beginPath(),s.moveTo(a,l),s.lineTo(a+h+.06,l+e*.24),s.lineTo(a-h+.06,l+e*.24),s.closePath(),s.fill(),s.fillStyle=o,s.beginPath(),s.moveTo(a,l),s.lineTo(a+h,l+e*.22),s.lineTo(a-h,l+e*.22),s.closePath(),s.fill(),s.fillStyle=Xe(o,.18),s.beginPath(),s.moveTo(a,l),s.lineTo(a+h,l+e*.22),s.lineTo(a+h*.35,l+e*.2),s.closePath(),s.fill()}}else if(t==="poplar"){const o=["#d9a83a","#c99a2e","#e0b84a"][Math.floor(i()*3)];ns(s,i,a,e*.42,r*.42,e*.38,14,o)}else if(t==="birch"){const o=["#e0b33c","#d8b84e","#c9a43a"][Math.floor(i()*3)];ns(s,i,a,e*.33,r*.48,e*.26,11,o),Sr(s,()=>{for(let c=0;c<14;c++)s.beginPath(),s.arc(a+(i()-.5)*r*.8,e*(.2+i()*.3),.05+i()*.05,0,Math.PI*2),s.fill()})}else if(t==="linden"){const o=["#a8a24a","#b9a94a","#8f9a5b"][Math.floor(i()*3)];ns(s,i,a,e*.38,r*.48,e*.32,12,o)}else{const o=ts[Math.floor(i()*ts.length)];ns(s,i,a,e*.37,r*.5,e*.32,10,o),Sr(s,()=>{for(let c=0;c<9;c++)s.beginPath(),s.ellipse(r*(.2+i()*.6),e*(.16+i()*.4),.05,.1,i()*3,0,Math.PI*2),s.fill()})}if(t!=="spruce"){s.fillStyle=t==="maple"?ts[Math.floor(i()*ts.length)]:"#d9a83a";for(let o=0;o<3;o++)s.beginPath(),s.ellipse(a+(i()-.5)*r*.9,e*(.7+i()*.25),.06,.035,i()*3,0,Math.PI*2),s.fill()}})}function _m(){return rt(.9,4.2,n=>{n.fillStyle=Ee.iron,n.fillRect(.4,.9,.1,3.3),n.fillRect(.28,4,.34,.2),n.beginPath(),n.moveTo(.15,.9),n.lineTo(.75,.9),n.lineTo(.62,.3),n.lineTo(.28,.3),n.closePath(),n.fill(),n.fillStyle=Ee.glass,n.fillRect(.34,.42,.22,.4),n.fillStyle=Ee.iron,n.beginPath(),n.arc(.45,.28,.12,0,Math.PI*2),n.fill()})}function Nl(n){return rt(n,6,e=>{e.fillStyle=Ee.mountain,e.beginPath(),e.moveTo(0,6);for(let t=0;t<=n;t+=.5)e.lineTo(t,6-(2.4+1.6*Math.sin(t/n*Math.PI)+.25*Math.sin(t*.9)));e.lineTo(n,6),e.fill()},{res:.45})}const vm={habitat(n){const e=[[0,3.2,2.2],[1.6,3.2,2.2],[3.2,3.2,2.2],[.8,2.2,2],[2.6,2.2,2],[1.4,1.2,2.2],[3.4,1.2,1.8],[2.2,.2,2]];for(const[t,i,r]of e)z(n,t,i+.6,r,1,Ee.mid),z(n,t+.2,i+.9,r*.5,.35,Ee.glass)},biosphere(n){n.fillStyle=Ee.mid,n.beginPath(),n.arc(2.4,2.6,2.3,Math.PI*.95,Math.PI*2.05),n.lineTo(4.7,4.6),n.lineTo(.1,4.6),n.fill(),Sr(n,()=>{n.lineWidth=.07;for(let e=-6;e<=6;e++)n.beginPath(),n.moveTo(2.4+e*.5,0),n.lineTo(2.4+e*.5+2.4,4.6),n.stroke(),n.beginPath(),n.moveTo(2.4+e*.5,0),n.lineTo(2.4+e*.5-2.4,4.6),n.stroke();for(let e=.6;e<4.6;e+=.62)n.beginPath(),n.moveTo(0,e),n.lineTo(5,e),n.stroke()})},clock(n){n.fillStyle=Ee.mid,n.fillRect(.9,1.2,1.2,4.8),n.beginPath(),n.moveTo(.8,1.3),n.lineTo(1.5,0),n.lineTo(2.2,1.3),n.fill(),n.fillRect(.3,5.2,2.4,.8),n.fillStyle=Ee.cream,n.beginPath(),n.arc(1.5,2,.36,0,Math.PI*2),n.fill(),n.fillStyle=Ee.mid,n.fillRect(1.47,1.75,.06,.28),n.fillRect(1.5,1.97,.22,.06)},bridge(n){n.fillStyle=Ee.far;const e=3.4,t=i=>e-.35-2.5*Math.max(0,1-((i-7)/4.6)**2);n.fillRect(0,e,14,.32);for(const i of[2.2,11.4])n.fillRect(i,e,.55,2.6);n.beginPath(),n.moveTo(2.4,e);for(let i=2.4;i<=11.6;i+=.1)n.lineTo(i,t(i));n.lineTo(11.6,e),n.closePath(),n.fill(),Sr(n,()=>{for(let i=2.8;i<11.2;i+=.6){const r=Math.min(t(i),t(i+.6))+.18;e-.12-r<.25||(n.beginPath(),n.moveTo(i+.1,e-.1),n.lineTo(i+.3,r),n.lineTo(i+.5,e-.1),n.fill(),n.beginPath(),n.moveTo(i+.4,r),n.lineTo(i+.6+.2,r),n.lineTo(i+.6,e-.3),n.fill())}}),n.fillRect(6.55,t(6.6)-.8,.14,.85),n.fillRect(7.3,t(7.35)-.8,.14,.85)},stadium(n){n.fillStyle=Ee.far,n.beginPath(),n.ellipse(3.6,5.2,3.4,1,0,Math.PI,0),n.lineTo(7,6),n.lineTo(.2,6),n.fill(),n.beginPath(),n.moveTo(.8,5.2),n.lineTo(1.6,5.2),n.lineTo(3.2,.4),n.lineTo(2.7,.2),n.closePath(),n.fill(),n.lineWidth=.05,n.strokeStyle=Ee.far;for(let e=0;e<6;e++)n.beginPath(),n.moveTo(3.1,.5),n.quadraticCurveTo(4.5,2+e*.4,1+e,4.4),n.stroke()},skyline(n){const e=[[.2,3.4,1],[1.3,2,1.2],[2.6,.9,1.5],[4.3,1.6,1.1],[5.5,.4,1.6],[7.3,2.4,1],[8.4,1.4,1.3],[9.9,3,1]];n.fillStyle=Ee.far;for(const[t,i,r]of e)n.fillRect(t,i,r,7-i);n.fillStyle=Xe(Ee.far,-.1),n.fillRect(3.15,.9,.4,6.1),n.fillStyle=Ee.far,n.beginPath(),n.moveTo(5.5,.45),n.lineTo(6.3,0),n.lineTo(7.1,.45),n.fill(),n.fillStyle="rgba(242, 222, 172, .55)";for(const[t,i,r]of e)for(let s=i+.35;s<6.6;s+=.42)n.fillRect(t+.15,s,r-.3,.08)},silo(n){n.fillStyle="#c9bc9f";for(let e=0;e<6.4;e+=.8)n.fillRect(e,1.2,.72,4.8),n.beginPath(),n.arc(e+.36,1.2,.36,Math.PI,0),n.fill();n.fillRect(6.4,.2,1.6,5.8)},refinery(n){const e="#9a7a5f",t="#78604d",i="#bdb6a7",r="rgba(62, 52, 43, .75)";for(const[s,a,o]of[[.4,1.6,.8],[1.5,2.5,.95]]){z(n,s,a,o,5.6-a,i),n.fillStyle=i,n.beginPath(),n.arc(s+o/2,a,o/2,Math.PI,0),n.fill(),n.fillStyle=Xe(i,-.18),n.fillRect(s+o*.62,a,o*.38,5.6-a);for(let c=a+.7;c<5.4;c+=.9)z(n,s-.12,c,o+.24,.06,Ee.iron);z(n,s+o+.05,a+.2,.05,5.4-a,Ee.iron)}for(const[s,a,o]of Dc){const c=n.createLinearGradient(0,a,0,5.6);c.addColorStop(0,e),c.addColorStop(1,t),n.fillStyle=c,n.fillRect(s,a,o,5.6-a),z(n,s,a,o,.45,"#c9c2b2"),z(n,s+o*.65,a+.45,o*.35,5.15-a,"rgba(60, 45, 35, .18)"),n.save(),n.beginPath(),n.rect(s,a+.45,o,5.6-a),n.clip(),n.strokeStyle=r,n.lineWidth=.06;for(let l=a+.5;l<5.8;l+=.85)n.beginPath(),n.moveTo(s,l),n.lineTo(s+o,l+.42),n.stroke();n.restore(),z(n,s-.1,a+.55,o+.2,.06,Ee.iron)}z(n,.2,4.7,8.6,.12,"#8d8577"),z(n,.2,5,8.6,.08,"#8d8577"),z(n,0,5.6,9,1.4,"#a06b55"),z(n,0,5.5,9,.12,"#80584a");for(let s=.3;s<8.7;s+=.55)z(n,s,5.95,.32,.38,"rgba(242, 222, 172, .7)")},port(n){const e=["#a1624e","#6f8b84","#b59a62","#5f7590","#9c7c62","#7d8f6c","#b07a5c"],t=Ct(29);z(n,0,6.4,11,.6,"#b3aa96");for(let r=0;r<3;r++)for(let s=.2;s<10.6;s+=.95)r===2&&t()<.35||(z(n,s,6.4-(r+1)*.46,.9,.42,e[Math.floor(t()*e.length)]),z(n,s+.1,6.4-(r+1)*.46+.08,.7,.03,"rgba(255,255,255,.18)"));const i="#5d7d99";n.strokeStyle=i,n.fillStyle=i,n.lineCap="round";for(const[r,s,a]of[[1.7,.1,5],[6.6,4.9,10.9]]){const o=r+1.7;n.fillRect(r,2.2,.2,4.2),n.fillRect(o,2.2,.2,4.2),n.fillRect(r-.1,3.9,o-r+.4,.16),n.lineWidth=.08,n.beginPath(),n.moveTo(r+.1,2.3),n.lineTo(o+.1,3.9),n.moveTo(o+.1,2.3),n.lineTo(r+.1,3.9),n.stroke(),n.fillRect(s,2,a-s,.24),n.lineWidth=.06;const c=[r+.95,.4];n.beginPath(),n.moveTo(r+.1,2),n.lineTo(...c),n.lineTo(o+.1,2),n.moveTo(...c),n.lineTo(s+.2,2),n.moveTo(...c),n.lineTo(a-.2,2),n.stroke(),z(n,r+1.1,1.62,.9,.4,"#e8e2d2");const l=s+(a-s)*.25;z(n,l,2.24,.4,.16,Ee.iron),n.strokeStyle=Ee.iron,n.lineWidth=.025,n.beginPath(),n.moveTo(l+.1,2.4),n.lineTo(l+.1,4),n.moveTo(l+.3,2.4),n.lineTo(l+.3,4),n.stroke(),z(n,l-.25,4,.9,.42,e[(r|0)%e.length]),n.strokeStyle=i}},station(n){z(n,.2,3.3,7.4,.3,"#d9d6cc");for(let t=.2;t<7.6;t+=.62)z(n,t,3.6,.62,.95,"#cfcabd");z(n,.2,2,7.2,1.3,"#ebe8e0"),z(n,.2,2.2,7.2,.75,"#c3cfd2");for(let t=.2;t<7.5;t+=.58)z(n,t,1.8,.14,1.5,"#b9b8b0");z(n,3.5,1.45,.6,.45,"#ebe8e0"),z(n,7.4,1.15,5.5,.22,"#c3a58f"),z(n,7.5,1.35,5.3,2.5,"#a5644c");for(let t=0;t<3;t++)for(let i=7.75;i<11.4;i+=.42)z(n,i,1.6+t*.7,.22,.34,t===1?"rgba(242, 222, 172, .75)":Ee.glassDark);for(let t=11.6;t<12.7;t+=.36)z(n,t,1.6,.2,1.9,Ee.glassDark);z(n,7.4,3.85,5.5,.7,"#9d927f"),Sr(n,()=>{for(let t=.51;t<7.5;t+=.62)n.beginPath(),n.arc(t,4.55,.24,Math.PI,0),n.lineTo(t+.24,4.6),n.lineTo(t-.24,4.6),n.fill();for(let t=7.8;t<12.8;t+=.62)n.beginPath(),n.arc(t,4.55,.22,Math.PI,0),n.lineTo(t+.22,4.6),n.lineTo(t-.22,4.6),n.fill()}),n.fillStyle="#f3f1ea";const e=Ct(41);for(let t=0;t<40;t++)n.beginPath(),n.ellipse(.4+e()*8,4.55+e()*.35,.2+e()*.35,.08+e()*.08,0,0,Math.PI*2),n.fill();z(n,0,4.75,13,.25,"#bcd0cc")},liftBridge(n){const e="#7d6858";n.strokeStyle=e,n.fillStyle=e,n.lineCap="square";for(const t of[.15,4.25,10.25,14.35])z(n,t,5.15,.5,1.85,"#b8b0a0");z(n,0,5,qn.from,.15,e),z(n,qn.to,5,15-qn.to,.15,e);for(const[t,i]of[[.2,4.4],[10.6,14.8]]){n.lineWidth=.1,n.beginPath(),n.moveTo(t,5),n.lineTo(t+.7,3.6),n.lineTo(i-.7,3.6),n.lineTo(i,5),n.stroke(),n.lineWidth=.05;const a=6,o=(i-t-2*.7)/a;for(let c=0;c<=a;c++){const l=t+.7+c*o;n.beginPath(),n.moveTo(l,3.6),n.lineTo(l,5),n.stroke(),c<a&&(n.beginPath(),n.moveTo(l,c<a/2?5:3.6),n.lineTo(l+o,c<a/2?3.6:5),n.stroke())}}for(const t of[4.4,9.6]){n.lineWidth=.12,n.beginPath(),n.moveTo(t+.06,.6),n.lineTo(t+.06,5.05),n.moveTo(t+.94,.6),n.lineTo(t+.94,5.05),n.stroke(),n.lineWidth=.045;for(let i=.6;i<5;i+=.62)n.beginPath(),n.moveTo(t,i),n.lineTo(t+1,i+.62),n.moveTo(t+1,i),n.lineTo(t,i+.62),n.moveTo(t,i),n.lineTo(t+1,i),n.stroke();n.beginPath(),n.arc(t+.5,.42,.36,0,Math.PI*2),n.fill(),n.fillStyle="#c9bfae",n.beginPath(),n.arc(t+.5,.42,.14,0,Math.PI*2),n.fill(),n.fillStyle=e}n.lineWidth=.09,n.beginPath(),n.moveTo(4.4,.62),n.lineTo(10.6,.62),n.moveTo(5.4,1.15),n.lineTo(9.6,1.15),n.stroke(),n.lineWidth=.045;for(let t=5.4;t<9.6;t+=.6)n.beginPath(),n.moveTo(t,1.15),n.lineTo(t+.3,.62),n.lineTo(t+.6,1.15),n.stroke()}},xm={habitat:[5.6,4.8],biosphere:[4.8,4.6],clock:[3,6],bridge:[14,6],stadium:[7,6],skyline:[11,7],silo:[8,6],refinery:[9,7],port:[11,7],station:[13,5],liftBridge:[15,7]};function bm(n){const[e,t]=xm[n];return rt(e,t,vm[n],{res:.75})}const Mm="'IM Fell English', Georgia, serif",la="'Atlas Water Italic', Georgia, serif";function io(n,e){const t=document.createElement("canvas").getContext("2d");return t.font=e,t.measureText(n).width}const Fl=["card","tag","postcard","notebook","chart"],Ol=["#f7f2e6","#f4e8d2","#e9eef0","#f4e6e2","#eaf0e1"],Bl=[Ee.wood,Ee.wood,"#b5483a","#3f6f8f","#4f7a5f","#d9b04a"];function Sm(n,e,t=0,i=1){const r=Fl[t%Fl.length],s=Ct(i),a=Ol[Math.floor(s()*Ol.length)],o=Bl[Math.floor(s()*Bl.length)],c=r==="notebook",l=c?`italic 500 {s} ${la}`:`{s} ${Mm}`,h=c?.56:.48,f=io(n,l.replace("{s}",`${h*100}px`))/100,m=e?io(e,`italic 500 32px ${la}`)/100:0,d=r==="tag"?1:r==="postcard"?1.25:.6,_=Math.max(1.8,f,m)+d,M=(e?1.25:.95)+(r==="postcard"?.15:0),u=.32,p=(s()-.5)*.03,R=r==="tag"?(_+.5)/2:r==="postcard"?(_-.6)/2+.05:_/2,T=u+(e?.62:.66)+(r==="postcard"?.08:0);return{...rt(_,M+u,S=>{const v=new Path2D;if(r==="tag")v.moveTo(.35,u),v.lineTo(_,u),v.lineTo(_,u+M),v.lineTo(.35,u+M),v.lineTo(0,u+M-.3),v.lineTo(0,u+.3),v.closePath();else if(r==="notebook"){v.moveTo(0,u+.06);for(let g=0;g<=_+.001;g+=.12)v.lineTo(g,u+(Math.round(g/.12)%2?0:.08));v.lineTo(_,u+M),v.lineTo(0,u+M),v.closePath()}else v.rect(0,u,_,M);if(S.save(),S.translate(.04,.05),S.fillStyle="rgba(70, 55, 35, .25)",S.fill(v),S.restore(),S.fillStyle=r==="tag"?"#d8c096":r==="chart"?"#efe3c6":a,S.fill(v),S.save(),S.clip(v),r==="card")S.strokeStyle="rgba(75, 67, 56, .35)",S.lineWidth=.02,S.strokeRect(.09,u+.09,_-.18,M-.18);else if(r==="tag"){S.fillStyle="rgba(120, 90, 50, .12)";for(let g=0;g<40;g++)S.fillRect(s()*_,u+s()*M,.08,.01);S.fillStyle="#c4a874",S.beginPath(),S.arc(.32,u+M/2,.16,0,Math.PI*2),S.fill()}else if(r==="postcard"){S.strokeStyle="rgba(75, 67, 56, .3)",S.lineWidth=.018,S.strokeRect(.07,u+.07,_-.14,M-.14);const g=_-.62,E=u+.12;S.fillStyle="#fbf8f0",S.fillRect(g-.03,E-.03,.5,.56),S.fillStyle=["#b5483a","#3f6f8f","#4f7a5f"][Math.floor(s()*3)],S.fillRect(g+.03,E+.03,.38,.44),S.fillStyle="#f3e3b0",S.beginPath(),S.arc(g+.22,E+.22,.09,0,Math.PI*2),S.fill(),S.strokeStyle="rgba(60, 50, 40, .45)",S.lineWidth=.014,S.beginPath(),S.arc(g-.05,E+.32,.2,0,Math.PI*2),S.stroke();for(let x=0;x<3;x++){S.beginPath();for(let C=g-.05;C<g+.6;C+=.04)S.lineTo(C,E+.18+x*.1+Math.sin(C*25)*.015);S.stroke()}}else if(r==="notebook"){S.strokeStyle="rgba(80, 120, 170, .35)",S.lineWidth=.012;for(let g=u+.32;g<u+M;g+=.2)S.beginPath(),S.moveTo(0,g),S.lineTo(_,g),S.stroke();S.strokeStyle="rgba(190, 70, 60, .45)",S.beginPath(),S.moveTo(.28,u),S.lineTo(.28,u+M),S.stroke()}else if(r==="chart"){S.strokeStyle="rgba(110, 92, 70, .22)",S.lineWidth=.014;for(let x=0;x<6;x++){S.beginPath();for(let C=0;C<=_;C+=.08){const D=u+.15+x*.22+.05*Math.sin(C*2.3+x*1.7);C?S.lineTo(C,D):S.moveTo(C,D)}S.stroke()}const g=_-.3,E=u+M-.3;S.fillStyle="rgba(162, 89, 64, .55)",S.beginPath(),S.moveTo(g,E-.18),S.lineTo(g+.05,E),S.lineTo(g,E+.18),S.lineTo(g-.05,E),S.closePath(),S.fill(),S.beginPath(),S.moveTo(g-.18,E),S.lineTo(g,E+.05),S.lineTo(g+.18,E),S.lineTo(g,E-.05),S.closePath(),S.fill(),S.strokeStyle="rgba(110, 92, 70, .35)",S.strokeRect(.08,u+.08,_-.16,M-.16)}S.restore();const A=r==="tag"?(_+.5)/2:r==="postcard"?(_-.6)/2+.05:_/2;S.save(),S.setTransform(1,0,0,1,0,0),S.translate(A*Oe,(u+M/2)*Oe),S.rotate(p),S.translate(-A*Oe,-(u+M/2)*Oe),S.fillStyle=c?"#2f3a55":Ee.ink,S.textAlign="center",S.textBaseline="alphabetic",S.font=l.replace("{s}",`${h*Oe}px`),S.fillText(n,A*Oe,(u+(e?.62:.66)+(r==="postcard"?.08:0))*Oe),e&&(S.fillStyle=c?"#4a5470":"#6a5b49",S.font=`italic 500 ${.32*Oe}px ${la}`,S.fillText(e,A*Oe,(u+1+(r==="postcard"?.1:0))*Oe)),S.restore(),r==="tag"&&(S.strokeStyle="#8a7350",S.lineWidth=.025,S.beginPath(),S.moveTo(.32,u+M/2),S.quadraticCurveTo(.5,u-.05,_/2-.05,.3),S.stroke(),S.fillStyle="#f4ead4",S.beginPath(),S.arc(.32,u+M/2,.07,0,Math.PI*2),S.fill()),z(S,_/2-.08,0,.16,.5,o),z(S,_/2+.02,0,.06,.5,Xe(o,-.18)),z(S,_/2-.1,.2,.2,.05,"#8d8a82")}),nameW:f,textX:R,nameBase:T,hasRole:!!e}}function ym(n,e){const t=io(e,"bold 40px Helvetica, Arial, sans-serif")/100,i=Math.max(2.4,t+1.2);return rt(i,4.6,r=>{z(r,i/2-.06,.9,.12,3.7,Ee.iron),r.fillStyle=Ee.signBlue,r.beginPath(),r.roundRect(0,0,i,.95,.1),r.fill(),r.strokeStyle="#f4f1e8",r.lineWidth=.04,r.beginPath(),r.roundRect(.07,.07,i-.14,.81,.07),r.stroke(),r.save(),r.setTransform(1,0,0,1,0,0),r.fillStyle="#f4f1e8",r.textBaseline="middle",r.font=`bold ${.26*Oe}px Helvetica, Arial, sans-serif`,r.textAlign="left",r.fillText(n,.22*Oe,.48*Oe),r.font=`bold ${.4*Oe}px Helvetica, Arial, sans-serif`,r.textAlign="center",r.fillText(e,(i/2+.2)*Oe,.5*Oe),r.restore()})}const pr={lit:"#f6efdd",mid:"#e8dec6",deep:"#c2b392",crease:"rgba(92, 78, 60, .42)"};function Tm(n=null){return{...rt(3.9,2.5,s=>{s.translate(1.95,2.02),s.lineJoin="round",s.lineCap="round";const a=T=>{const y=new Path2D;return T.forEach(([S,v],A)=>A?y.lineTo(S,v):y.moveTo(S,v)),y.closePath(),y},o={l:a([[-.78,-.58],[0,-1.87],[0,-.58]]),r:a([[0,-1.87],[.78,-.58],[0,-.58]])},c=a([[-1.78,-.9],[-1.5,-.62],[1.5,-.62],[1.78,-.9],[1.12,.3],[-1.12,.3]]),l=a([[-1.78,-.9],[-1.5,-.62],[-.78,-.62],[-1.12,.3]]),h=a([[1.78,-.9],[1.5,-.62],[.78,-.62],[1.12,.3]]),f=a([[-1.5,-.62],[1.5,-.62],[1.42,-.44],[-1.42,-.44]]),m=a([[0,-1.87],[.12,-1.62],[.86,-.58],[.78,-.58]]),d=(T,y)=>{s.fillStyle=y,s.strokeStyle=y,s.lineWidth=.014,s.fill(T),s.stroke(T)},_=new Path2D;[m,o.l,o.r,c].forEach(T=>_.addPath(T)),s.fillStyle=pr.mid,s.fill(_);const M=(T,y,S,v)=>{const A=s.createLinearGradient(0,T,0,y);return A.addColorStop(0,S),A.addColorStop(1,v),A};d(m,pr.deep),d(o.l,M(-1.87,-.6,"#f8f2e3","#ece3cd")),d(o.r,M(-1.87,-.6,"#d9ccb0","#cbbd9e")),d(c,pr.mid),d(l,M(-.9,.3,"#f6efdd","#e9dfc8")),d(h,M(-.9,.3,"#d6c9ac","#c8b998")),d(f,pr.lit);const u=new Path2D;if([o.l,o.r,c].forEach(T=>u.addPath(T)),s.save(),s.clip(u),n){s.globalCompositeOperation="multiply",s.globalAlpha=.42;const T=n.naturalWidth||n.width,y=n.naturalHeight||n.height;s.drawImage(n,T*.18,y*.32,T*.5,y*.62,-2,-1.95,4,2.35),s.globalCompositeOperation="source-over",s.globalAlpha=1}else{s.strokeStyle="rgba(110, 92, 70, .2)",s.lineWidth=.014;for(let T=0;T<7;T++){s.beginPath();for(let y=-1.9;y<=1.9;y+=.05){const S=-1.3+T*.24+.08*Math.sin(y*2.3+T*1.7)+.04*Math.sin(y*5.1+T);y===-1.9?s.moveTo(y,S):s.lineTo(y,S)}s.stroke()}}s.strokeStyle="rgba(158, 70, 50, .45)",s.lineWidth=.022,s.setLineDash([.05,.06]),s.beginPath(),s.moveTo(-1.5,-.1),s.bezierCurveTo(-.8,-.35,-.1,.12,.6,-.2),s.bezierCurveTo(.9,-.33,1.2,-.3,1.45,-.42),s.stroke(),s.setLineDash([]),s.fillStyle="rgba(92, 78, 60, .16)",s.fill(o.r),s.fill(h),s.fillStyle="rgba(255, 252, 242, .12)",s.fill(o.l),s.fill(l),s.fill(f);const p=s.createLinearGradient(0,-.44,0,-.25);p.addColorStop(0,"rgba(92, 78, 60, .16)"),p.addColorStop(1,"rgba(92, 78, 60, 0)"),s.fillStyle=p,s.fillRect(-1.8,-.44,3.6,.2);const R=s.createLinearGradient(0,-.1,0,.3);R.addColorStop(0,"rgba(70, 100, 100, 0)"),R.addColorStop(1,"rgba(70, 100, 100, .35)"),s.fillStyle=R,s.fillRect(-1.8,-.1,3.6,.4),s.restore(),s.strokeStyle=pr.crease,s.lineWidth=.022,s.stroke(new Path2D("M0 -1.87 L0 -0.64 M-0.78 -0.62 L-1.12 0.3 M0.78 -0.62 L1.12 0.3 M-1.42 -0.44 L1.42 -0.44 M-1.5 -0.62 L1.5 -0.62")),s.fillStyle="rgba(92, 78, 60, .1)",s.fill(a([[0,-.62],[.78,-.62],[.9,-.5],[.05,-.5]])),s.strokeStyle="rgba(255, 253, 246, .55)",s.lineWidth=.014,s.stroke(new Path2D("M-0.76 -0.62 L0 -1.84 M-1.74 -0.88 L-1.5 -0.64 M1.5 -0.64 L1.74 -0.88")),s.strokeStyle="rgba(75, 66, 54, .45)",s.lineWidth=.018,s.stroke(a([[-1.78,-.9],[-1.5,-.62],[-.78,-.62],[0,-1.87],[.12,-1.62],[.86,-.62],[1.5,-.62],[1.78,-.9],[1.12,.3],[-1.12,.3]]))},{grainy:!0,res:2.2}),waterline:2.5-2.02,tip:1.87}}const is={w:2.5,h:2.4},_t={white:"#f9f5eb",belly:"#e9e2d2",grey:"#b6b4ab",greyDark:"#97948b",far:"#8c897f",black:"#2f2b27",bill:"#e8bd4c",spot:"#c4473a",legs:"#d89a80",eye:"#2b2622",ring:"#efcf62"},ca={up:{w:[-.02,-.82],t:[.5,-1.32]},mid:{w:[-.06,-.42],t:[.62,-.58]},down:{w:[.02,.4],t:[.42,.86]},land:{w:[-.32,-.78],t:[-.12,-1.3]},fold:{w:[.2,-.36],t:[.78,-.42]}};function vs(n,{w:e,t},i,r=!1){const[s,a,o,c]=r?[-.02,-.12,.45,-.1]:[-.16,-.06,.36,-.02],l=r?[.14,-.06]:[0,0],h=[e[0]+l[0],e[1]+l[1]],f=[t[0]+l[0],t[1]+l[1]],m=h[1]<0?-1:1,d=new Path2D;d.moveTo(s,a),d.quadraticCurveTo(s-.08,(a+h[1])/2+.06*m,h[0],h[1]),d.quadraticCurveTo((h[0]+f[0])/2,(h[1]+f[1])/2+.1*m,f[0],f[1]);const _=4;let M=f[0],u=f[1];for(let T=1;T<=_;T++){const y=T/_,S=Math.sin(y*Math.PI),v=f[0]+(o-f[0])*y+.24*S,A=f[1]+(c-f[1])*y-.04*m*S;d.quadraticCurveTo((M+v)/2+.05,(u+A)/2-.05*m,v,A),M=v,u=A}d.closePath(),n.fillStyle=i,n.fill(d),n.save(),n.clip(d),n.fillStyle=_t.black,n.beginPath(),n.arc(f[0],f[1],.36,0,Math.PI*2),n.fill(),n.fillStyle=_t.white;const p=f[0]+(h[0]-f[0])*.12,R=f[1]+(h[1]-f[1])*.12;if(n.beginPath(),n.arc(p,R,.045,0,Math.PI*2),n.fill(),!r){n.strokeStyle="rgba(249, 245, 235, .7)",n.lineWidth=.035,n.beginPath(),n.moveTo(s,a),n.quadraticCurveTo(s-.08,(a+h[1])/2+.06*m,h[0],h[1]),n.stroke(),n.strokeStyle=Xe(_t.grey,-.12),n.lineWidth=.02;for(const T of[.35,.6])n.beginPath(),n.moveTo(s+(h[0]-s)*T,a+(h[1]-a)*T),n.lineTo(o+(f[0]-o)*T*.8,c+(f[1]-c)*T*.8),n.stroke()}n.restore()}function Cc(n,e,t,i=0){n.save(),n.translate(e,t),n.rotate(i),n.fillStyle=_t.white,n.beginPath(),n.ellipse(0,0,.24,.21,0,0,Math.PI*2),n.fill(),n.fillStyle=_t.bill,n.beginPath(),n.moveTo(-.18,-.06),n.lineTo(-.5,-.03),n.quadraticCurveTo(-.55,-.01,-.52,.04),n.lineTo(-.44,.05),n.lineTo(-.18,.06),n.closePath(),n.fill(),n.fillStyle=_t.spot,n.beginPath(),n.arc(-.43,.03,.022,0,Math.PI*2),n.fill(),n.strokeStyle=Xe(_t.bill,-.3),n.lineWidth=.012,n.beginPath(),n.moveTo(-.2,.012),n.lineTo(-.5,.012),n.stroke(),n.fillStyle=_t.ring,n.beginPath(),n.arc(-.07,-.05,.045,0,Math.PI*2),n.fill(),n.fillStyle=_t.eye,n.beginPath(),n.arc(-.07,-.05,.03,0,Math.PI*2),n.fill(),n.fillStyle="#fff",n.beginPath(),n.arc(-.08,-.06,.009,0,Math.PI*2),n.fill(),n.restore()}function Pc(n,e=0,t=!1){n.strokeStyle=_t.legs,n.lineWidth=.05,n.lineCap="round",n.lineJoin="round";const i=t?[[-.02,.2,-.16-e,.86],[.16,.2,.08+e,.9]]:[[-.06,.4,-.1,.93],[.12,.4,.15,.93]];for(const[r,s,a,o]of i)n.beginPath(),n.moveTo(r,s),n.lineTo(a,o),n.stroke(),n.fillStyle=_t.legs,n.beginPath(),n.moveTo(a+.03,o-.02),n.lineTo(a-.17,o+.02),n.lineTo(a+.03,o+.03),n.closePath(),n.fill()}function kl(n,e){Pc(n),n.fillStyle=_t.white,n.beginPath(),n.moveTo(.5,.02),n.lineTo(.98,-.02),n.lineTo(.98,.1),n.lineTo(.58,.28),n.closePath(),n.fill(),e?vs(n,e,_t.far,!0):(n.fillStyle=_t.black,n.beginPath(),n.moveTo(.45,-.02),n.bezierCurveTo(.8,-.05,1.05,-.02,1.2,.06),n.bezierCurveTo(1,.13,.75,.16,.5,.15),n.closePath(),n.fill(),n.fillStyle=_t.white,n.beginPath(),n.arc(1.05,.05,.03,0,Math.PI*2),n.arc(.92,.075,.026,0,Math.PI*2),n.fill());const t=new Path2D("M-0.55 -0.2 C-0.68 0.15 -0.36 0.48 0.05 0.47 C0.4 0.46 0.62 0.3 0.75 0.1 L0.42 -0.16 C0.1 -0.31 -0.3 -0.31 -0.55 -0.2 Z");if(n.fillStyle=_t.white,n.fill(t),n.save(),n.clip(t),n.fillStyle=_t.belly,n.beginPath(),n.ellipse(.05,.52,.62,.2,0,0,Math.PI*2),n.fill(),n.restore(),n.fillStyle=_t.white,n.fill(new Path2D("M-0.8 -0.46 C-0.82 -0.16 -0.62 0.0 -0.45 0.05 L-0.2 -0.2 C-0.3 -0.35 -0.36 -0.55 -0.42 -0.62 Z")),e)vs(n,e,_t.grey);else{const i=new Path2D("M-0.36 -0.18 C-0.1 -0.33 0.36 -0.28 0.7 -0.05 C0.84 0.04 0.9 0.08 0.95 0.1 C0.6 0.21 0.2 0.25 -0.1 0.18 C-0.3 0.13 -0.43 -0.02 -0.36 -0.18 Z");n.fillStyle=_t.grey,n.fill(i),n.save(),n.clip(i),n.strokeStyle=_t.greyDark,n.lineWidth=.02;for(const[r,s,a,o]of[[-.2,0,.5,.06],[-.05,.1,.7,.1],[0,-.15,.6,-.04]])n.beginPath(),n.moveTo(r,s),n.quadraticCurveTo((r+a)/2,s+.06,a,o),n.stroke();n.restore(),n.strokeStyle=_t.white,n.lineWidth=.035,n.beginPath(),n.moveTo(-.12,.18),n.bezierCurveTo(.2,.25,.6,.2,.92,.1),n.stroke()}Cc(n,-.6,-.52)}function zl(n,e,{tipUp:t=0,dangle:i=!1}={}){n.save(),n.rotate(t),vs(n,e,_t.far,!0),n.fillStyle=_t.white,n.beginPath(),n.moveTo(.5,-.08),n.lineTo(1.02,i?.02:-.1),n.quadraticCurveTo(1.08,.04,1,i?.24:.1),n.lineTo(.5,.1),n.closePath(),n.fill();const r=new Path2D("M-0.6 -0.12 C-0.5 -0.25 0.3 -0.22 0.6 -0.08 L0.62 0.1 C0.3 0.22 -0.4 0.2 -0.6 0.05 Z");n.fillStyle=_t.white,n.fill(r),n.save(),n.clip(r),n.fillStyle=_t.belly,n.beginPath(),n.ellipse(0,.24,.7,.13,0,0,Math.PI*2),n.fill(),n.restore(),n.restore(),i?Pc(n,.04,!0):(n.fillStyle=_t.legs,n.beginPath(),n.ellipse(.46,.08,.12,.03,-.1,0,Math.PI*2),n.fill()),n.save(),n.rotate(t),vs(n,e,_t.grey),Cc(n,-.72,-.12,-t*.4),n.restore()}function Em(n){return rt(is.w,is.h,e=>{e.translate(is.w/2,is.h-.95),n==="stand"?kl(e,null):n==="fold"?kl(e,ca.fold):n==="land"?zl(e,ca.land,{tipUp:.42,dangle:!0}):zl(e,ca[n])},{grainy:!1,res:1.4})}function Am(n,{colour:e,top:t=Xe(e,.08),seed:i=1,height:r=1.6,amp:s=.2,length:a=2,glints:o=0,foam:c=0,streaks:l=0}={}){const h=Ct(i),f=Math.max(1,Math.round(n/a)),m=f*3,d=h()*6,_=900,M=[];for(let u=0;u<=_;u++){const p=u/_*Math.PI*2*f,R=(p-.55*Math.sin(p))/(Math.PI*2*f)*n,T=s*(1-Math.cos(p))*.5+s*.18*(1-Math.cos(u/_*Math.PI*2*m+d))*.5+s*.12;M.push([R,T])}return rt(n,r,u=>{const p=new Path2D;p.moveTo(0,r);for(const[y,S]of M)p.lineTo(y,S);p.lineTo(n,r),p.closePath();const R=u.createLinearGradient(0,0,0,r);R.addColorStop(0,t),R.addColorStop(.55,e),R.addColorStop(1,e),u.fillStyle=R,u.fill(p),u.save(),u.clip(p);const T=(y,S,v)=>{u.strokeStyle=S,u.lineWidth=v,u.beginPath(),M.forEach(([A,g],E)=>E?u.lineTo(A,g+y):u.moveTo(A,g+y)),u.stroke()};T(.03,"rgba(250, 248, 238, .75)",.05),T(.13,"rgba(40, 70, 72, .12)",.07),u.fillStyle="rgba(250, 248, 238, .5)";for(let y=0;y<o;y++){const S=h()*n,v=s*1.3+.12+h()*(r*.55-s),A=.12+h()*.4;u.globalAlpha=.35+h()*.5,u.fillRect(S,v,A,.03),h()<.4&&u.fillRect(S+A+.06,v,A*.35,.03)}u.fillStyle="rgba(250, 248, 238, .35)";for(let y=0;y<l;y++)u.globalAlpha=.3+h()*.5,u.fillRect(h()*n,s*1.4+h()*(r*.5),.6+h()*1.8,.035);u.globalAlpha=1,u.restore(),u.fillStyle="rgba(250, 248, 238, .95)";for(let y=0;y<f;y++){if(h()>c)continue;const S=Math.round(y/f*_),[v,A]=M[S],g=.6+h()*.5;u.beginPath(),u.moveTo(v-.28*g,A+.07*g),u.quadraticCurveTo(v-.05*g,A-.1*g,v+.22*g,A-.02*g),u.quadraticCurveTo(v+.3*g,A+.06*g,v+.16*g,A+.08*g),u.quadraticCurveTo(v+.1*g,A+.01*g,v-.02*g,A+.04*g),u.quadraticCurveTo(v-.15*g,A+.06*g,v-.28*g,A+.07*g),u.fill()}},{grainy:!0})}function wm(){return rt(16,9,n=>{const e=n.createLinearGradient(0,0,0,9);e.addColorStop(0,"#e2dccb"),e.addColorStop(.6,"#efe9d8"),e.addColorStop(1,"#f3e6cc"),n.fillStyle=e,n.fillRect(0,0,16,9),n.fillStyle="rgba(244, 220, 170, .55)",n.beginPath(),n.arc(11.5,3.2,.9,0,Math.PI*2),n.fill()},{grainy:!0,res:.3})}function Rm(){return rt(6,6,n=>{n.translate(3,3),n.strokeStyle=Ee.mid,n.lineWidth=.14,n.beginPath(),n.arc(0,0,2.6,0,Math.PI*2),n.stroke(),n.lineWidth=.06,n.beginPath(),n.arc(0,0,2.3,0,Math.PI*2),n.stroke();for(let e=0;e<14;e++){const t=e/14*Math.PI*2;n.beginPath(),n.moveTo(0,0),n.lineTo(Math.cos(t)*2.6,Math.sin(t)*2.6),n.stroke(),n.fillStyle=e%3?Ee.mid:"#a7745a",n.beginPath(),n.arc(Math.cos(t)*2.75,Math.sin(t)*2.75,.2,0,Math.PI*2),n.fill()}n.fillStyle=Ee.mid,n.beginPath(),n.arc(0,0,.3,0,Math.PI*2),n.fill()},{res:.8})}function Cm(){return rt(4,4.4,n=>{n.fillStyle=Ee.mid,n.beginPath(),n.moveTo(2,.2),n.lineTo(.4,4.4),n.lineTo(.75,4.4),n.lineTo(2,.9),n.lineTo(3.25,4.4),n.lineTo(3.6,4.4),n.closePath(),n.fill(),n.fillRect(.2,4.1,3.6,.3)},{res:.8})}function Pm(){return rt(13,3.4,n=>{n.fillStyle="#5d4c46",n.beginPath(),n.moveTo(0,2),n.lineTo(13,2),n.lineTo(12.2,3.4),n.lineTo(.9,3.4),n.closePath(),n.fill(),z(n,.3,2,12.5,.18,"#8e3b2f");const e=["#8e3b2f","#3f6b5b","#b5853a","#2f4f6e","#a9573f","#6f8b84"];for(let t=4.2,i=0;t<12.2;t+=.95,i++)z(n,t,1.3,.9,.7,e[i%e.length]),i%2&&z(n,t,.6,.9,.7,e[(i+2)%e.length]);z(n,.8,.2,2.4,1.8,"#ede6d4");for(let t=1;t<3;t+=.45)z(n,t,.5,.25,.2,Ee.glassDark);z(n,1.6,-0,.5,.25,"#ede6d4"),z(n,2.5,0,.3,.6,"#5d4c46")})}function Lc(){const n=document.createElement("canvas");n.width=n.height=64;const e=n.getContext("2d"),t=e.createRadialGradient(32,32,0,32,32,30);return t.addColorStop(0,"rgba(255,255,255,1)"),t.addColorStop(.55,"rgba(255,255,255,.85)"),t.addColorStop(1,"rgba(255,255,255,0)"),e.fillStyle=t,e.fillRect(0,0,64,64),n}const Dc=[[3,.9,.42],[4.1,.3,.48],[5.25,1.2,.4],[6.4,.5,.46],[7.7,1,.42]],qn={from:5.4,to:9.6,deckBottom:5.15,height:.9,rise:3};function Lm(){const n=qn.to-qn.from,e=qn.height;return rt(n,e,t=>{const i="#7d6858";t.strokeStyle=i,t.lineWidth=.09,t.beginPath(),t.moveTo(.05,.08),t.lineTo(n-.05,.08),t.stroke(),z(t,0,e-.2,n,.2,i),t.lineWidth=.05;for(let r=.05;r<n-.1;r+=.52)t.beginPath(),t.moveTo(r,e-.2),t.lineTo(r+.26,.08),t.lineTo(r+.52,e-.2),t.stroke();t.beginPath(),t.moveTo(.05,.08),t.lineTo(.05,e),t.moveTo(n-.05,.08),t.lineTo(n-.05,e),t.stroke()},{res:.75})}function ha(n){const e=Ct(n);return rt(2,1.6,t=>{t.fillStyle="#f5f1e7";for(let i=0;i<6;i++)t.beginPath(),t.arc(.5+e()*1,.6+e()*.5,.3+e()*.25,0,Math.PI*2),t.fill();t.fillStyle="rgba(214, 205, 186, .55)",t.beginPath(),t.ellipse(1,1.25,.7,.16,0,0,Math.PI*2),t.fill()},{res:.35})}function Vl(n,{flat:e=!1}={}){const t=Ct(n),i=e?6+Math.floor(t()*3):4+Math.floor(t()*3),r=[];let s=.9;for(let h=0;h<i;h++){const f=h/(i-1),m=e?.38+t()*.25:.5+Math.sin(f*Math.PI)*(.5+t()*.3);r.push([s+m*.55,m,0]),s+=m*(e?1.1:.95)+t()*.15}const a=s+.9,o=e?1.8:3.6,c=o-.4;if(!e){const h=r[Math.floor(i/2)],f=t()<.5?1:2;for(let m=0;m<f;m++){const d=h[1]*(.62+t()*.18);r.push([h[0]+(m-(f-1)/2)*d*1.3+(t()-.5)*.3,d,h[1]*.75])}}const l=(h,f,m,d)=>{h.beginPath();const _=(y,S,v)=>{h.moveTo(y+v,S),h.arc(y,S,v,0,Math.PI*2)};for(const[y,S,v]of r)_(y+f,c-S*.62-v+m,S+d);const M=r.filter(y=>!y[2]);for(let y=1;y<M.length;y++){const[S,v]=M[y-1],[A,g]=M[y],E=Math.min(v,g)*.85;_((S+A)/2+f,c-E*.55+m,E+d)}const[u,p]=M[0],[R,T]=M[M.length-1];h.roundRect(u-p*.35+f-d,c-.56+m-d,R+T*.35-(u-p*.35)+d*2,.56+d*2,Math.max(.01,.28+d))};return rt(a,o,h=>{h.fillStyle="rgba(196, 182, 156, .75)",l(h,-.08,.14,0),h.fill("nonzero"),h.fillStyle="#f4eee0",l(h,0,0,0),h.fill("nonzero"),h.save(),l(h,0,0,0),h.clip("nonzero"),h.fillStyle="#fcfaf3",l(h,.1,-.1,-.16),h.fill("nonzero");const f=h.createLinearGradient(0,c-.6,0,c);f.addColorStop(0,"rgba(214, 200, 172, 0)"),f.addColorStop(1,"rgba(214, 200, 172, .45)"),h.fillStyle=f,h.fillRect(0,c-.6,a,.62),h.restore();const m=document.createElement("canvas");m.width=h.canvas.width,m.height=h.canvas.height;const d=m.getContext("2d");d.setTransform(h.getTransform()),d.fillStyle="rgba(255, 255, 250, .85)",l(d,0,0,0),d.fill("nonzero"),d.globalCompositeOperation="destination-out",l(d,-.02,.06,0),d.fill("nonzero"),d.fillRect(0,c-.45,a,1),h.save(),h.setTransform(1,0,0,1,0,0),h.drawImage(m,0,0),h.restore()},{res:.5})}const Tt={shell:"#6f5f3a",shellMid:"#837146",shellLight:"#9c8a57",seam:"rgba(48, 38, 22, .6)",map:"rgba(222, 202, 128, .75)",keel:"#2f2a1f",rim:"#d8c07a",rimDark:"#b49c5c",skin:"#3b3c30",skinLight:"#4c4d3e",stripe:"#d7c35f",claw:"#d9cfb4",eye:"#e3c25a"},ro={w:2.7,h:1.25},Gl={x:.52,y:.76},Dm={w:1.15,h:.62,x:1.02,y:.36};function rs(n,e,t,i,r,s,a,o=!0){if(n.fillStyle=a,n.beginPath(),n.moveTo(e-s/2,t),n.quadraticCurveTo(e-s/2+i*.4,t+r*.6,e+i-s*.38,t+r),n.lineTo(e+i+s*.42,t+r),n.quadraticCurveTo(e+s/2+i*.3,t+r*.5,e+s/2,t),n.closePath(),n.fill(),o){n.fillStyle=Tt.claw;for(const c of[-.3,0,.3]){const l=e+i+c*s*.8;n.beginPath(),n.moveTo(l-.03,t+r-.01),n.lineTo(l-.07,t+r+.06),n.lineTo(l+.02,t+r),n.fill()}}}function Im(){const{w:n,h:e}=ro;return rt(n,e,t=>{rs(t,.75,.92,-.12,.2,.22,Xe(Tt.skin,-.25),!1),rs(t,1.95,.92,.1,.19,.24,Xe(Tt.skin,-.25),!1),t.fillStyle=Tt.skin,t.beginPath(),t.moveTo(2.15,.84),t.quadraticCurveTo(2.45,.9,2.6,1.03),t.quadraticCurveTo(2.4,1,2.15,.98),t.closePath(),t.fill(),t.strokeStyle=Tt.stripe,t.lineWidth=.018,t.beginPath(),t.moveTo(2.2,.9),t.quadraticCurveTo(2.42,.94,2.55,1.01),t.stroke(),t.fillStyle=Tt.rimDark,t.beginPath(),t.moveTo(.35+.1,.84),t.quadraticCurveTo((.35+2.25)/2,1+.1,2.25-.08,.86),t.lineTo(2.25-.12,.8),t.lineTo(.35+.14,.78),t.closePath(),t.fill(),t.fillStyle=Tt.rim,t.beginPath(),t.moveTo(.35+.12,.82),t.quadraticCurveTo((.35+2.25)/2,1+.04,2.25-.1,.84),t.lineTo(2.25-.12,.78),t.lineTo(.35+.14,.76),t.closePath(),t.fill();const o=new Path2D;o.moveTo(.35,.8),o.bezierCurveTo(.35+.02,.45,.75,.3,1.25,.3),o.bezierCurveTo(1.75,.3,2.12,.42,2.25,.7);const c=[[2.27,.74],[2.2,.77],[2.24,.8],[2.14,.82]];for(const[m,d]of c)o.lineTo(m,d);o.lineTo(.35+.05,.84),o.closePath(),t.fillStyle=Tt.shell,t.fill(o),t.save(),t.clip(o),t.fillStyle=Tt.shellMid,t.beginPath(),t.ellipse(1.2,.36,.9,.3,0,0,Math.PI*2),t.fill(),t.fillStyle=Tt.shellLight,t.beginPath(),t.ellipse(1.05,.31,.55,.12,-.05,0,Math.PI*2),t.fill(),t.fillStyle=Xe(Tt.shell,-.12),t.beginPath(),t.moveTo(.35,.7),t.bezierCurveTo(.9,.66,1.7,.66,2.25+.05,.64),t.lineTo(2.25+.1,.9),t.lineTo(.35,.9),t.closePath(),t.fill(),t.strokeStyle=Tt.seam,t.lineWidth=.02;for(let m=.35+.17;m<2.25;m+=.19)t.beginPath(),t.moveTo(m,.68),t.lineTo(m+.015,.84),t.stroke();const l=[[.42,.95],[.95,1.5],[1.5,2],[2,2.3]];t.strokeStyle=Tt.seam,t.lineWidth=.024,t.beginPath(),t.moveTo(.35+.05,.66),t.bezierCurveTo(.9,.5,1.7,.5,2.25,.6),t.stroke();for(const[m]of l.slice(1))t.beginPath(),t.moveTo(m-.05,.33),t.quadraticCurveTo(m+.02,.5,m,.68),t.stroke();const h=Ct(13);t.strokeStyle=Tt.map,t.lineWidth=.011,l.forEach(([m,d],_)=>{const M=.55+(_===0||_===3?.04:0);for(let u=0;u<3;u++){const p=(d-m)*(.22+u*.13),R=.05+u*.035,T=(m+d)/2+(h()-.5)*.08;t.beginPath();for(let y=0;y<=24;y++){const S=Math.PI*(1.08+.84*(y/24)),v=1+(h()-.5)*.18,A=T+Math.cos(S)*p*v,g=M+.06+Math.sin(S)*R*v;y?t.lineTo(A,g):t.moveTo(A,g)}t.stroke()}}),t.lineWidth=.009;for(let m=0;m<9;m++){const d=.51+m*.2;t.beginPath(),t.moveTo(d-.06,.83),t.quadraticCurveTo(d+(h()-.5)*.04,.74+h()*.03,d+.06,.83),t.stroke()}const f=t.createLinearGradient(0,.3,0,.9);f.addColorStop(0,"rgba(255, 248, 220, .08)"),f.addColorStop(1,"rgba(30, 24, 12, .22)"),t.fillStyle=f,t.fill(o),t.restore(),t.fillStyle=Tt.keel;for(const[m,d]of[[.86,.37],[1.26,.31],[1.66,.35]])t.beginPath(),t.moveTo(m-.09,d+.03),t.quadraticCurveTo(m-.01,d-.06,m+.06,d+0),t.lineTo(m+.08,d+.03),t.closePath(),t.fill();t.strokeStyle="rgba(255, 250, 230, .45)",t.lineWidth=.02,t.beginPath(),t.moveTo(.35+.04,.68),t.bezierCurveTo(.35+.06,.45,.75,.3+.01,1.25,.3+.01),t.stroke(),rs(t,.62,.86,-.16,.2,.26,Tt.skin),rs(t,2.02,.86,.12,.2,.28,Tt.skinLight),t.strokeStyle="rgba(215, 195, 95, .8)",t.lineWidth=.016,t.beginPath(),t.moveTo(.6,.88),t.quadraticCurveTo(.55,.96,.5,1.03),t.moveTo(2,.88),t.quadraticCurveTo(2.06,.96,2.1,1.03),t.stroke()},{grainy:!0,res:1.8})}function Um(){const{w:n,h:e,x:t,y:i}=Dm;return rt(n,e,r=>{const s=new Path2D;s.moveTo(t+.1,i-.14),s.quadraticCurveTo(.65,i-.19,.42,i-.17),s.lineTo(.42,i+.07),s.quadraticCurveTo(.6,i+.1,t+.1,i+.16),s.closePath(),r.fillStyle=Tt.skin,r.fill(s),r.save(),r.clip(s),r.strokeStyle=Tt.stripe,r.lineWidth=.022;for(const o of[-.1,-.03,.04,.11])r.beginPath(),r.moveTo(t+.1,i+o*1.1),r.quadraticCurveTo(.6,i+o-.04,.3,i+o*.6-.05),r.stroke();r.restore();const a=new Path2D;a.moveTo(.52,i-.15),a.bezierCurveTo(.44,i-.28,.2,i-.28,.1,i-.15),a.quadraticCurveTo(.03,i-.1,.035,i-.04),a.quadraticCurveTo(.11,i+.07,.3,i+.08),a.quadraticCurveTo(.46,i+.08,.53,i+.03),a.closePath(),r.fillStyle=Tt.skinLight,r.fill(a),r.save(),r.clip(a),r.fillStyle="rgba(255, 245, 210, .08)",r.beginPath(),r.ellipse(.3,i-.2,.2,.06,0,0,Math.PI*2),r.fill(),r.strokeStyle=Tt.stripe,r.lineWidth=.018,r.beginPath(),r.moveTo(.52,i-.06),r.quadraticCurveTo(.36,i-.07,.24,i-.04),r.stroke(),r.beginPath(),r.moveTo(.52,i+.03),r.quadraticCurveTo(.3,i+.04,.12,i+.02),r.stroke(),r.restore(),r.fillStyle=Tt.stripe,r.beginPath(),r.ellipse(.35,i-.13,.055,.035,.25,0,Math.PI*2),r.fill(),r.fillStyle=Tt.eye,r.beginPath(),r.arc(.19,i-.13,.042,0,Math.PI*2),r.fill(),r.fillStyle="#16140f",r.beginPath(),r.ellipse(.19,i-.13,.034,.014,0,0,Math.PI*2),r.fill(),r.fillStyle="#fff8e0",r.beginPath(),r.arc(.178,i-.145,.009,0,Math.PI*2),r.fill(),r.strokeStyle="rgba(20, 18, 12, .65)",r.lineWidth=.012,r.beginPath(),r.moveTo(.05,i-.03),r.quadraticCurveTo(.15,i-0,.27,i-.03),r.stroke(),r.fillStyle="#16140f",r.beginPath(),r.arc(.06,i-.1,.008,0,Math.PI*2),r.fill(),r.strokeStyle="rgba(255, 250, 230, .35)",r.lineWidth=.012,r.beginPath(),r.moveTo(.5,i-.17),r.bezierCurveTo(.42,i-.27,.2,i-.27,.11,i-.15),r.stroke()},{grainy:!0,res:2.2})}const gr={w:4.4,h:1.05,top:.32};function Nm(){const{w:n,h:e}=gr;return rt(n,e,t=>{const i="#6a523f";t.fillStyle=i,t.beginPath(),t.moveTo(1.05,.38),t.lineTo(.72,0),t.lineTo(.86,-0),t.lineTo(1.24,.36),t.fill(),t.beginPath(),t.roundRect(.1,.3,4,.68,.34),t.fill(),t.fillStyle=Xe(i,.14),t.beginPath(),t.roundRect(.25,.32,3.7,.2,.1),t.fill(),t.strokeStyle=Xe(i,-.32),t.lineWidth=.026;for(const r of[.5,.64,.79])t.beginPath(),t.moveTo(.35,r),t.bezierCurveTo(1.3,r-.05,2.6,r+.06,3.8,r),t.stroke();t.fillStyle="#b08d62",t.beginPath(),t.ellipse(4,.64,.17,.33,0,0,Math.PI*2),t.fill(),t.strokeStyle="#8a6b48",t.lineWidth=.018;for(const r of[.07,.13,.2])t.beginPath(),t.ellipse(4,.64,r*.5,r,0,0,Math.PI*2),t.stroke();t.fillStyle="#7d8a4f",t.beginPath(),t.ellipse(2.4,.33,.42,.06,0,0,Math.PI*2),t.fill(),t.fillStyle="rgba(40, 70, 72, .28)",t.fillRect(.1,.8,4.1,.18)},{grainy:!0,res:1.6})}const us={w:6.2,h:4.9,windowX:4.25};function Fm(){const{w:n,h:e}=us;return rt(n,e,t=>{const i=Ct(61),r="#a09e98",s="#a7a59f",a="#8f8d87",o="#7d7b76",c="#b4b2ab",l=4.55,h=.42,f=1.55,m=1.1,d=3.25,_=5.45;z(t,m-.22,f,.22,l-f,o),z(t,_,f,.2,l-f,Xe(o,-.08)),z(t,m,f,d-m,l-f,s),z(t,d,f,_-d,l-f,a);for(let L=0;L<700;L++){const k=m-.2+i()*(_-m+.4),H=f+i()*(l-f);t.fillStyle=i()<.5?"rgba(50, 48, 45, .22)":"rgba(235, 232, 225, .25)",t.fillRect(k,H,.025,.025)}z(t,m-.3,l-h,_-m+.6,h,o),z(t,m-.3,l-h,_-m+.6,.06,c),z(t,m-.25,f-.2,_-m+.5,.2,c),z(t,m-.25,f-.5,_-m+.5,.3,r),z(t,m-.48,f-.72,_-m+.96,.24,c);for(let L=m-.42;L<_+.42;L+=.16)z(t,L,f-.5,.09,.08,o);z(t,m-.48,f-.5,_-m+.96,.03,"rgba(40, 38, 35, .35)"),z(t,m-.05,f-1.28,_-m+.1,.56,r),z(t,m-.05,f-1.28,d-m,.56,s);for(const[L,k]of[[m+.35,1.25],[d+.3,1.5]]){z(t,L,f-1.12,k,.26,"#3b3a37");for(let H=f-1.08;H<f-.88;H+=.05)z(t,L+.04,H,k-.08,.015,"#6a6863")}z(t,m-.14,f-1.4,_-m+.28,.13,"#5f5d58");for(const L of[m-.12,d-.15,_-.18]){z(t,L,f+.42,.3,l-h-f-.42,c);for(let k=0;k<4;k++)z(t,L+.05+k*.065,f+.5,.025,l-h-f-.55,"rgba(70, 68, 64, .45)");z(t,L-.04,l-h-.12,.38,.12,c),z(t,L-.05,f+.02,.4,.08,c),t.fillStyle="#c4c2bb",t.beginPath(),t.moveTo(L-.02,f+.1),t.quadraticCurveTo(L+.15,f+.5,L+.32,f+.1),t.closePath(),t.fill(),t.beginPath(),t.arc(L+.02,f+.15,.08,0,Math.PI*2),t.arc(L+.28,f+.15,.08,0,Math.PI*2),t.fill(),t.strokeStyle="rgba(70, 68, 64, .5)",t.lineWidth=.018,t.beginPath(),t.arc(L+.02,f+.15,.04,0,Math.PI*1.6),t.stroke(),t.beginPath(),t.arc(L+.28,f+.15,.04,Math.PI,Math.PI*2.6),t.stroke(),t.beginPath(),t.moveTo(L+.15,f+.38),t.lineTo(L+.15,f+.16),t.stroke()}const M=m+.12;z(t,M,f+.32,1.85,.27,"#3a3936"),z(t,M,f+.32,.06,.27,"#b4352d"),t.save(),t.setTransform(1,0,0,1,0,0),t.fillStyle="#efe9dc",t.textBaseline="middle",t.font=`500 ${.145*Oe}px Helvetica, Arial, sans-serif`,t.fillText("Café de la Maison ronde",(M+.12)*Oe,(f+.46)*Oe),t.restore();const u=1,p=m+(d-m-u)/2+.05,R=f+.95,T=l-h-.05;t.fillStyle=c,t.beginPath(),t.moveTo(p-.16,T),t.lineTo(p-.16,R+u/2),t.arc(p+u/2,R+u/2,u/2+.16,Math.PI,0),t.lineTo(p+u+.16,T),t.closePath(),t.fill(),t.fillStyle="#3c3a36",t.beginPath(),t.moveTo(p,T),t.lineTo(p,R+u/2),t.arc(p+u/2,R+u/2,u/2,Math.PI,0),t.lineTo(p+u,T),t.closePath(),t.fill(),t.fillStyle="#e8d7ae",t.beginPath(),t.moveTo(p+.06,R+u/2),t.arc(p+u/2,R+u/2,u/2-.06,Math.PI,0),t.closePath(),t.fill(),t.strokeStyle="#3c3a36",t.lineWidth=.035;for(let L=1;L<6;L++){const k=Math.PI+L/6*Math.PI;t.beginPath(),t.moveTo(p+u/2,R+u/2),t.lineTo(p+u/2+Math.cos(k)*u/2,R+u/2+Math.sin(k)*u/2),t.stroke()}t.fillStyle="#3c3a36",t.beginPath(),t.arc(p+u/2,R+u/2,.12,Math.PI,0),t.fill();const y=R+u/2+.06;z(t,p+.06,y,u-.12,T-y-.06,"#d9b67c");for(let L=y+.25;L<T-.5;L+=.32){z(t,p+.08,L,u-.16,.03,"#8a6a47");for(let k=p+.1;k<p+u-.15;k+=.13)z(t,k,L-.12,.08,.12,["#b5853a","#8e3b2f","#6f8b84","#f1e6c8"][Math.floor(i()*4)])}z(t,p+u/2-.02,y,.04,T-y,"#3c3a36"),z(t,p+.06,y+.55,u-.12,.04,"#3c3a36"),z(t,p+.6,T-.75,.14,.1,"#e9e4d8"),z(t,p-.06,T-.42,u+.12,.04,"#25231f");for(let L=p-.04;L<p+u+.06;L+=.08)z(t,L,T-.42,.022,.42,"#25231f");for(let L=p;L<p+u;L+=.16)t.strokeStyle="#25231f",t.lineWidth=.02,t.beginPath(),t.arc(L+.08,T-.3,.07,Math.PI,0),t.stroke();for(const L of[p-.42,p+u+.3])z(t,L,R+.35,.1,.14,"#dcdad3"),z(t,L+.02,R+.37,.06,.1,"#f3e2b0");const S=d+.45,v=1,A=f+.85,g=l-h-.55;z(t,S-.15,A-.15,v+.3,g-A+.3,Xe(c,-.08)),z(t,S,A,v,g-A,"#3c3a36"),z(t,S+.06,A+.06,v-.12,.4,"#d8c8a2");for(const L of[1/3,2/3])z(t,S+v*L-.015,A+.06,.03,.4,"#3c3a36");z(t,S+.08,A+.56,v-.16,g-A-.62,"#f0d9a6"),z(t,S+.12,A+.58,v-.24,g-A-.66,"#e9c483"),z(t,S+.08,A+.56,.06,g-A-.62,"#f4f2ec"),z(t,S+v-.14,A+.56,.06,g-A-.62,"#f4f2ec"),z(t,S-.24,A+.56,.2,g-A-.6,"#3c3a36"),z(t,S+.2,A+.6,.56,.32,"#1f1e1c"),t.save(),t.setTransform(1,0,0,1,0,0),t.fillStyle="#ecebe6",t.textAlign="center",t.textBaseline="middle",t.font=`bold ${.06*Oe}px Helvetica, Arial, sans-serif`,t.fillText("COMMANDER ICI",(S+.48)*Oe,(A+.7)*Oe),t.fillText("ORDER HERE",(S+.48)*Oe,(A+.83)*Oe),t.restore(),z(t,S-.1,g,v+.2,.08,c),z(t,0,l,n,e-l,"#bdb6a4");for(let L=0;L<120;L++)t.fillStyle="rgba(90, 84, 72, .18)",t.fillRect(i()*n,l+i()*(e-l),.04,.03);const E=.05,x=1.45,C=1.05,D=l-C+.12;z(t,E,D,x,C,"#a8835b");for(let L=E+.18;L<E+x;L+=.18)z(t,L,D,.015,C,"rgba(70, 50, 30, .35)");z(t,E-.04,D-.08,x+.08,.1,"#8c6c4a"),t.fillStyle="#d9894a",t.beginPath(),t.ellipse(E+.45,D+.6,.38,.32,.3,0,Math.PI*2),t.fill(),t.fillStyle="#3f6f8f",t.beginPath(),t.ellipse(E+.25,D+.3,.22,.14,-.6,0,Math.PI*2),t.fill(),t.beginPath(),t.ellipse(E+1,D+.75,.3,.16,.4,0,Math.PI*2),t.fill();for(const[L,k,H]of[[E+.55,D+.42,.13],[E+1.1,D+.35,.11],[E+.3,D+.82,.1]])t.fillStyle="#7a4f35",t.beginPath(),t.arc(L,k,H,0,Math.PI*2),t.fill(),t.fillStyle="#2b2622",t.beginPath(),t.arc(L-H*.35,k-H*.1,H*.13,0,Math.PI*2),t.arc(L+H*.35,k-H*.1,H*.13,0,Math.PI*2),t.fill();t.fillStyle="#e8b9a0",t.beginPath(),t.ellipse(E+.8,D+.55,.16,.08,.5,0,Math.PI*2),t.fill(),t.fillStyle="#7fb0c9",t.fillRect(E+1.15,D+.12,.18,.14),t.fillStyle="#f3f1ec",t.beginPath(),t.moveTo(1.2,l+.12),t.lineTo(1.42,l-1),t.lineTo(1.85,l-1),t.lineTo(1.72,l+.12),t.fill(),z(t,1.47,l-.93,.33,.1,"#c9c4b8");for(let L=l-.78;L<l-.05;L+=.12)z(t,1.47-(L-l+.78)*.15,L,.3,.055,"#e08a55")})}function Om(){return rt(10.4,8.6,t=>{const i="#d6cdb8",r="#bdb39c";z(t,0,1.2,6.6,8.6-1.2,i),z(t,6.6-.9,1.2,.9,8.6-1.2,r),z(t,-.12,1.2-.3,6.6+.24,.34,"#c8bea7");for(let d=0;d<6.6;d+=.3)z(t,d+.05,1.2+.04,.16,.12,r);z(t,.2,1.2+.3,6.6-.4,.42,"#cfc5ae"),t.save(),t.setTransform(1,0,0,1,0,0),t.fillStyle="#6b5f4c",t.textAlign="center",t.textBaseline="middle",t.font=`600 ${.2*Oe}px Georgia, serif`,t.fillText("CENTRE D’AMITIÉ AUTOCHTONE",6.6/2*Oe,(1.2+.52)*Oe),t.restore();for(let d=.45;d<6.6-.4;d+=.75)z(t,d,1.2+.95,.42,.62,Ee.glassDark);z(t,0,1.2+1.8,6.6,.14,r);for(let d=0;d<3;d++){const _=.45+d*1.55,M=1.05,u=1.2+2.4,p=7.3;z(t,_-.15,u-.15,M+.3,p-u+.2,r),t.fillStyle="#3d4a55",t.beginPath(),t.moveTo(_,p),t.lineTo(_,u+M/2),t.arc(_+M/2,u+M/2,M/2,Math.PI,0),t.lineTo(_+M,p),t.closePath(),t.fill(),t.strokeStyle="#7f8a8f",t.lineWidth=.035;for(const R of[.33,.66])t.beginPath(),t.moveTo(_+M*R,u+.2),t.lineTo(_+M*R,p),t.stroke();for(let R=u+1;R<p;R+=.7)t.beginPath(),t.moveTo(_,R),t.lineTo(_+M,R),t.stroke();t.fillStyle="rgba(242, 222, 172, .35)",t.fillRect(_+.1,u+1.1,M*.25,.5)}const c=5.05,l=1.25,h=5.9;t.fillStyle="#2f6a4f",t.beginPath(),t.moveTo(c,7.9),t.lineTo(c,h+l/2),t.arc(c+l/2,h+l/2,l/2,Math.PI,0),t.lineTo(c+l,7.9),t.closePath(),t.fill(),t.fillStyle="#3d4a55",t.fillRect(c+.12,h+.75,l-.24,1.05),t.fillStyle="#2f6a4f",t.fillRect(c+l/2-.03,h+.75,.06,1.05),t.fillStyle="#f0e6c8",t.beginPath(),t.arc(c+l/2,h+.42,.28,0,Math.PI*2),t.fill(),t.fillStyle="#e0b33c",t.beginPath(),t.arc(c+l/2,h+.42,.22,Math.PI,0),t.fill(),t.fillStyle="#4f86b5",t.beginPath(),t.arc(c+l/2,h+.42,.22,0,Math.PI),t.fill(),t.fillStyle="#f0e6c8",t.beginPath(),t.moveTo(c+l/2-.14,h+.52),t.lineTo(c+l/2,h+.22),t.lineTo(c+l/2+.14,h+.52),t.fill(),z(t,c-.1,7.9,l+.2,.12,r),z(t,0,7.4,6.6-1.6,1.2,r);for(let d=.05;d<6.6-1.7;d+=.55)z(t,d,7.95,.5,.04,"#a99f88");const f=6.6+.1,m=10.4-f;z(t,f,2.6,m,8.6-2.6,"#8f5a44"),t.fillStyle="#4f7a64",t.beginPath(),t.moveTo(f,2.7),t.lineTo(f+.35,.9),t.lineTo(10.4-.35,.9),t.lineTo(10.4,2.7),t.closePath(),t.fill(),z(t,f-.05,.8,m+.1,.12,"#3e6150");for(const d of[.55,2])t.fillStyle="#5c8a72",t.beginPath(),t.moveTo(f+d-.1,2.3),t.lineTo(f+d+.45,1.25),t.lineTo(f+d+1,2.3),t.fill(),z(t,f+d+.18,1.75,.55,.55,Ee.glass);z(t,f,2.65,m,.14,"#6e4636");for(let d=0;d<2;d++)for(let _=0;_<2;_++)z(t,f+.45+_*1.6,3.2+d*1.6,.8,1,d?Ee.glass:Ee.glassDark);z(t,f+.2,6.2,m-.4,.42,"#f2efe6"),t.save(),t.setTransform(1,0,0,1,0,0),t.fillStyle="#2f4f6e",t.textAlign="center",t.textBaseline="middle",t.font=`bold ${.24*Oe}px Helvetica, Arial, sans-serif`,t.fillText("Super marché",(f+m/2)*Oe,6.42*Oe),t.restore(),z(t,f+.3,6.8,m-1.3,1.5,Ee.glass),z(t,10.4-.85,6.75,.6,1.6,"#4b4338");for(const d of[-1,1]){const _=d<0?c-.22:c+l+.22,M=h+.05;t.save(),t.translate(_,M),t.scale(1.35,1.35),t.translate(-_,-M);const u=_+d*.75,p=M-1.15;z(t,_-.07,M-.04,.14,.12,"#8d8576"),t.strokeStyle="#ddd6c6",t.lineWidth=.05,t.lineCap="round",t.beginPath(),t.moveTo(_,M),t.lineTo(u,p),t.stroke(),t.fillStyle="#e0c65e",t.beginPath(),t.arc(u,p,.05,0,Math.PI*2),t.fill();const R=u+(_-u)*.55,T=p+(M-p)*.55,y=new Path2D;y.moveTo(u-d*.02,p+.05),y.lineTo(R,T),y.bezierCurveTo(R+d*.05,T+.3,R+d*.12,T+.55,R+d*.2,T+.78),y.bezierCurveTo(R+d*.36,T+.72,u+d*.18,p+.95,u+d*.28,p+.98),y.bezierCurveTo(u+d*.2,p+.6,u+d*.06,p+.3,u-d*.02,p+.05),y.closePath(),t.fillStyle="#b8352c",t.fill(y),t.save(),t.clip(y),t.fillStyle="rgba(70, 18, 14, .25)",t.beginPath(),t.ellipse(R+d*.22,T+.35,.08,.5,d*.25,0,Math.PI*2),t.fill(),t.restore();const S=(u+R)/2+d*.17,v=(p+T)/2+.36;t.fillStyle="#f0e6c8",t.beginPath(),t.arc(S,v,.13,0,Math.PI*2),t.fill(),t.fillStyle="#e0b33c",t.beginPath(),t.arc(S,v,.1,Math.PI,0),t.fill(),t.fillStyle="#4f86b5",t.beginPath(),t.arc(S,v,.1,0,Math.PI),t.fill(),t.restore()}})}function Bm(n){return rt(5.2,1,i=>{const s=new Path2D;s.moveTo(0,1);for(let l=0;l<=5.2+.001;l+=.05)s.lineTo(l,.12+.035*Math.sin(l*3.1)+.02*Math.sin(l*7.3+1));s.lineTo(5.2,1),s.closePath();const a=i.createLinearGradient(0,0,0,1);a.addColorStop(0,Xe(n,.1)),a.addColorStop(1,n),i.fillStyle=a,i.fill(s),i.save(),i.clip(s);const o=5.2/2;for(let l=0;l<7;l++){i.fillStyle=`rgba(40, 62, 64, ${.2-l*.025})`;const h=.12+.08+l*.08,f=1.45-l*.16;i.beginPath(),i.ellipse(o,h,f,.03,0,0,Math.PI*2),i.fill()}i.fillStyle="rgba(246, 239, 221, .22)";for(let l=0;l<4;l++)i.fillRect(o-.45+l*.08,.12+.14+l*.1,.9-l*.2,.025);i.restore(),i.strokeStyle="rgba(250, 248, 238, .8)",i.lineWidth=.035,i.beginPath();for(let l=.4;l<=5.2-.4;l+=.05){const h=.12+.035*Math.sin(l*3.1)+.02*Math.sin(l*7.3+1)+.02;l===.4?i.moveTo(l,h):i.lineTo(l,h)}i.stroke(),i.fillStyle="rgba(250, 248, 238, .95)";for(const[l,h]of[[o+1.7,1],[o+1.35,.6],[o-1.65,.55]])i.beginPath(),i.moveTo(l-.3*h,.12+.06*h),i.quadraticCurveTo(l-.05*h,.12-.1*h,l+.25*h,.12-.01*h),i.quadraticCurveTo(l+.32*h,.12+.07*h,l+.16*h,.12+.09*h),i.quadraticCurveTo(l+.08*h,.12+.02*h,l-.04*h,.12+.05*h),i.closePath(),i.fill();i.globalCompositeOperation="destination-in";const c=i.createLinearGradient(0,0,5.2,0);c.addColorStop(0,"rgba(0,0,0,0)"),c.addColorStop(.22,"rgba(0,0,0,1)"),c.addColorStop(.78,"rgba(0,0,0,1)"),c.addColorStop(1,"rgba(0,0,0,0)"),i.fillStyle=c,i.fillRect(0,0,5.2,1),i.globalCompositeOperation="source-over"},{grainy:!0,res:1.2})}function km(n,e){const t=Ct(e);return rt(n.w,n.h,i=>{for(const[r,s,a,o,c,l]of n.neon||[]){i.save(),i.setTransform(1,0,0,1,0,0),i.font=`italic 500 ${.36*Oe*.6}px 'Atlas Water Italic', Georgia, serif`,i.textAlign="center",i.textBaseline="middle",i.shadowColor=l,i.shadowBlur=.25*Oe*.6,i.fillStyle=l;for(let h=0;h<2;h++)i.fillText(c,(r+a/2)*Oe*.6,(s+o/2)*Oe*.6);i.restore()}for(const[r,s,a,o,c]of n.windows){if(t()<.28)continue;const l=t()<.2?"#ffe3a3":"#ffc96b",h=i.createRadialGradient(r+a/2,s+o/2,0,r+a/2,s+o/2,Math.max(a,o)*.95);h.addColorStop(0,"rgba(255, 196, 110, .35)"),h.addColorStop(1,"rgba(255, 196, 110, 0)"),i.fillStyle=h,i.fillRect(r-a,s-o*.5,a*3,o*2),i.fillStyle=l,c?(i.beginPath(),i.moveTo(r,s+o),i.lineTo(r,s+a/2),i.arc(r+a/2,s+a/2,a/2,Math.PI,0),i.lineTo(r+a,s+o),i.closePath(),i.fill()):i.fillRect(r,s,a,o),t()<.4&&(i.fillStyle="rgba(190, 110, 60, .45)",i.fillRect(r,s,a*(.25+t()*.2),o)),i.fillStyle="rgba(90, 60, 30, .8)",i.fillRect(r+a/2-.03,s+.05,.06,o-.05),i.fillRect(r,s+o*.45,a,.05)}},{grainy:!1,res:.6})}function zm(){const n=document.createElement("canvas");n.width=n.height=128;const e=n.getContext("2d"),t=e.createRadialGradient(64,64,0,64,64,62);return t.addColorStop(0,"rgba(255, 244, 210, 1)"),t.addColorStop(.08,"rgba(255, 228, 170, 1)"),t.addColorStop(.22,"rgba(255, 205, 130, .55)"),t.addColorStop(.55,"rgba(255, 190, 110, .16)"),t.addColorStop(1,"rgba(255, 190, 110, 0)"),e.fillStyle=t,e.fillRect(0,0,128,128),n}function Vm(n){const e=Ct(91);return rt(n,1.2,t=>{for(let i=0;i<n*1.6;i++){const r=e()*n,s=.1+e()*1,a=.15+e()*.7;t.fillStyle=`rgba(255, ${190+Math.floor(e()*50)}, 120, ${.25+e()*.55})`,t.fillRect(r,s,a,.035+e()*.03)}},{grainy:!1,res:.5})}const fi=["#2f4f6e","#8e3b2f","#3f6b5b","#b5853a","#5a4b6e","#6f6a60","#a9573f","#2d2b28"],ui=["#e9c4a3","#c99a73","#a8754f","#7a5238","#f0d2b6"],un=["#c0392f","#e0b33c","#3f6f8f","#2d2b28","#e9e4d8","#3f6b5b"],Qi=["#2d2420","#5a3d2a","#c9a46a","#1f1d1a","#8e8a84","#7a3b22"];function Eo(n,e,t,i,r,s={}){const a=s.kind??"plain",o=fi[Math.floor(e()*fi.length)],c=ui[Math.floor(e()*ui.length)],l=e()<.5?"#2b2a2e":"#3e4a5c",h=a==="jogger",f=a==="elder",m=!h&&e()<.4,d=!h&&a!=="hijab"&&e()<.4,_=un[Math.floor(e()*un.length)],M=(a==="plain"||a==="kid"||a==="backpack"||a==="beard"&&e()<.5)&&e()<.7,u=f?["#d9d6cf","#b9b5ad"][Math.floor(e()*2)]:Qi[Math.floor(e()*Qi.length)],p=f?.07:h?.06:0,R=r-.78,T=r-1.3,y=t==="a"?1:t==="b"?-.25:0;n.lineCap="round",n.lineJoin="round";const S=h?.34:.22;(t==="stand"?[[-.08,.05],[.08,-.03]]:[[-S*.9*y,0],[S*y,0]]).forEach(([k],H)=>{n.strokeStyle=H?l:Xe(l,-.3),n.lineWidth=.13,n.beginPath(),n.moveTo(i,R),h&&n.lineTo(i+k*.4+.08*(H?1:-.4),R+.38),n.lineTo(i+k,r-.06-(h&&H===0&&t==="a"?.12:0)),n.stroke(),n.fillStyle=h?"#e9e4d8":"#1f1d1a",n.beginPath(),n.ellipse(i+k+.05,r-.04-(h&&H===0&&t==="a"?.12:0),.1,.045,0,0,Math.PI*2),n.fill()});const A=i+p,g=T+(f?.04:0),E=t==="stand"?0:.18*y;if(n.strokeStyle=Xe(o,-.28),n.lineWidth=.11,n.beginPath(),n.moveTo(A,g+.08),h?(n.lineTo(A+.15*y,g+.32),n.lineTo(A+.3*y,g+.18)):n.lineTo(A+E,g+.5),n.stroke(),a==="backpack"||a==="kid"){const k=["#c0392f","#3f6f8f","#e0b33c","#3f6b5b"][Math.floor(e()*4)];n.fillStyle=k,n.beginPath(),n.roundRect(A-.34,g+.04,.22,.48,.06),n.fill(),n.fillStyle=Xe(k,-.2),n.fillRect(A-.33,g+.3,.2,.05)}n.fillStyle=o;const x=R+(h?-.02:m?.32:.06);n.beginPath(),n.moveTo(A-.15,g),n.lineTo(A+.15,g),n.lineTo(i+.2,x),n.lineTo(i-.2,x),n.closePath(),n.fill(),n.fillStyle="rgba(255, 250, 235, .12)",n.fillRect(A-.15,g,.08,x-g),d&&(n.fillStyle=un[Math.floor(e()*un.length)],n.fillRect(A-.12,g-.04,.24,.09),n.fillRect(A-.1,g+.04,.07,.22)),n.strokeStyle=Xe(o,-.12),n.lineWidth=.11;let C=s.hand??[A-E,g+.52];f&&!s.hand&&(C=[A+.24,g+.56]),n.beginPath(),n.moveTo(A,g+.08),h&&!s.hand&&(n.lineTo(A-.12*y,g+.32),C=[A-.02*y+.1,g+.2]),n.lineTo(...C),n.stroke(),n.fillStyle=c,n.beginPath(),n.arc(C[0],C[1],.045,0,Math.PI*2),n.fill(),s.cup&&(z(n,C[0]-.04,C[1]-.14,.09,.13,"#f3efe6"),z(n,C[0]-.04,C[1]-.1,.09,.04,"#8a6a47")),f&&(n.strokeStyle="#5a4030",n.lineWidth=.04,n.beginPath(),n.moveTo(C[0]-.08,C[1]-.03),n.quadraticCurveTo(C[0],C[1]-.09,C[0]+.02,C[1]),n.lineTo(C[0]+.06+E*.3,r-.02),n.stroke());const D=A+.02,L=g-.2;if(a==="long"){n.fillStyle=u,n.beginPath(),n.moveTo(D+.04,L-.17),n.bezierCurveTo(D-.2,L-.2,D-.25,L+.05,D-.22,L+.22),n.bezierCurveTo(D-.2,g+.18,D-.14,g+.32,D-.06,g+.34),n.quadraticCurveTo(D-.04,g+.24,D+0,g+.2),n.lineTo(D+.02,L+.08),n.closePath(),n.fill(),n.strokeStyle=Xe(u,.25),n.lineWidth=.012;for(const k of[-.1,-.04])n.beginPath(),n.moveTo(D+k,L-.12),n.quadraticCurveTo(D+k-.12,L+.15,D+k-.06,g+.25),n.stroke()}if(a==="hijab"){const k=["#3f6b5b","#8e3b2f","#5a4b6e","#2f4f6e","#b5853a","#e9e4d8"][Math.floor(e()*6)];n.fillStyle=k,n.beginPath(),n.arc(D-.01,L-.01,.19,0,Math.PI*2),n.fill(),n.beginPath(),n.moveTo(D-.2,L),n.lineTo(D-.22,g+.22),n.lineTo(D+.16,g+.18),n.lineTo(D+.14,L+.08),n.closePath(),n.fill()}n.fillStyle=c,n.beginPath(),n.arc(D,L,.15,0,Math.PI*2),n.fill(),n.beginPath(),n.arc(D+.14,L+.02,.035,0,Math.PI*2),n.fill(),n.fillStyle="#1f1d1a",n.beginPath(),n.arc(D+.07,L-.02,.016,0,Math.PI*2),n.fill(),a!=="hijab"&&(a==="beard"&&(n.fillStyle=u,n.beginPath(),n.moveTo(D-.06,L+.02),n.quadraticCurveTo(D-.02,L+.2,D+.1,L+.16),n.quadraticCurveTo(D+.15,L+.1,D+.14,L+.06),n.lineTo(D+.04,L+.07),n.closePath(),n.fill()),h?(n.fillStyle=u,n.beginPath(),n.arc(D-.02,L-.02,.155,Math.PI*.95,Math.PI*2.02),n.lineTo(D-.06,L+.05),n.closePath(),n.fill(),n.fillStyle=un[Math.floor(e()*un.length)],n.fillRect(D-.16,L-.1,.3,.06)):f?(n.fillStyle=u,n.beginPath(),n.arc(D-.02,L+0,.15,Math.PI*.85,Math.PI*1.3),n.lineTo(D-.05,L+.04),n.closePath(),n.fill(),n.fillStyle=["#5f574b","#3e4a5c","#6f5a43"][Math.floor(e()*3)],n.beginPath(),n.ellipse(D,L-.1,.17,.08,0,Math.PI,0),n.fill(),n.beginPath(),n.moveTo(D+.08,L-.11),n.lineTo(D+.26,L-.08),n.lineTo(D+.1,L-.06),n.closePath(),n.fill()):M?(n.fillStyle=_,n.beginPath(),n.arc(D-.01,L-.03,.16,Math.PI*1.02,Math.PI*1.98),n.fill(),n.fillRect(D-.17,L-.06,.32,.06),n.fillStyle=Xe(_,.25),n.beginPath(),n.arc(D-.01,L-.21,.055,0,Math.PI*2),n.fill()):a==="long"?(n.fillStyle=u,n.beginPath(),n.moveTo(D-.16,L+.04),n.arc(D-.01,L-.01,.16,Math.PI*.95,Math.PI*1.85),n.quadraticCurveTo(D+.17,L-.06,D+.12,L-.04),n.quadraticCurveTo(D+.02,L-.08,D-.03,L+.02),n.quadraticCurveTo(D-.06,L+.1,D-.06,L+.14),n.closePath(),n.fill()):(n.fillStyle=u,n.beginPath(),n.arc(D-.02,L-.02,.155,Math.PI*.95,Math.PI*2.02),n.lineTo(D-.06,L+.05),n.closePath(),n.fill(),a==="bun"&&(n.beginPath(),n.arc(D-.16,L-.13,.08,0,Math.PI*2),n.fill(),n.fillStyle=Xe(u,.22),n.beginPath(),n.arc(D-.14,L-.15,.03,0,Math.PI*2),n.fill(),n.fillStyle=un[Math.floor(e()*un.length)],n.fillRect(D-.13,L-.11,.035,.06))))}const _r={w:1.2,h:2};function Hl(n,e="a",t={}){return rt(_r.w,_r.h,i=>Eo(i,Ct(n),e,_r.w/2,_r.h,t),{grainy:!0,res:1.3})}const ds={w:2.6,h:2};function Gm(n,e="a"){return rt(ds.w,ds.h,t=>{const i=Ct(n),r=["#c9a46a","#3b3530","#e9e2d2","#8a5a3a"][Math.floor(i()*4)],s=.55,a=ds.h;Eo(t,i,e,s,a,{hand:[s+.32,a-.85]});const o=1.85,c=a-.5,l=e==="a"?.1:-.1;t.strokeStyle=Xe(r,-.2),t.lineWidth=.08,t.lineCap="round";for(const[h,f]of[[-.3,l],[.25,-l]])t.beginPath(),t.moveTo(o+h,c+.1),t.lineTo(o+h+f,a-.03),t.stroke();t.fillStyle=r,t.beginPath(),t.ellipse(o,c+.05,.42,.17,0,0,Math.PI*2),t.fill(),t.beginPath(),t.ellipse(o+.42,c-.14,.15,.13,0,0,Math.PI*2),t.fill(),t.beginPath(),t.ellipse(o+.56,c-.1,.1,.06,0,0,Math.PI*2),t.fill(),t.fillStyle=Xe(r,-.3),t.beginPath(),t.ellipse(o+.36,c-.2,.05,.11,-.4,0,Math.PI*2),t.fill(),t.fillStyle="#1f1d1a",t.beginPath(),t.arc(o+.65,c-.11,.025,0,Math.PI*2),t.arc(o+.46,c-.17,.018,0,Math.PI*2),t.fill(),t.strokeStyle=r,t.lineWidth=.06,t.beginPath(),t.moveTo(o-.4,c),t.quadraticCurveTo(o-.55,c-.2-l,o-.5,c-.32),t.stroke(),z(t,o+.3,c-.06,.06,.12,"#c0392f"),t.strokeStyle="#3b2f28",t.lineWidth=.022,t.beginPath(),t.moveTo(s+.32,a-.85),t.quadraticCurveTo(o-.1,a-.6,o+.32,c-.02),t.stroke()},{grainy:!0,res:1.3})}const on={w:2.4,h:2.3,r:.42,back:[.55,1.88],front:[1.85,1.88]};function Hm(n,e="a"){return rt(on.w,on.h,t=>{const i=Ct(n),r=fi[Math.floor(i()*fi.length)],s=ui[Math.floor(i()*ui.length)],a=un[Math.floor(i()*un.length)],o=["#3f6b5b","#2f4f6e","#8e3b2f","#e9e4d8"][Math.floor(i()*4)],[c,l]=on.back,[h,f]=on.front,m=[1.15,1.85],d=[.95,1.12],_=[1.68,1.05];t.lineCap="round",t.lineJoin="round";const M=e==="a"?[[.22,.05],[-.22,-.05]]:[[0,.22],[0,-.22]],u=[d[0]+.02,d[1]-.05],p=(T,y)=>{const S=[m[0]+T[0],m[1]+T[1]],v=[(u[0]+S[0])/2+.22,(u[1]+S[1])/2-.08];t.strokeStyle=y,t.lineWidth=.12,t.beginPath(),t.moveTo(...u),t.lineTo(...v),t.lineTo(...S),t.stroke(),t.fillStyle="#1f1d1a",t.beginPath(),t.ellipse(S[0]+.04,S[1],.09,.04,0,0,Math.PI*2),t.fill()};p(M[1],"#1f2228"),t.strokeStyle=o,t.lineWidth=.07,t.beginPath(),t.moveTo(c,l),t.lineTo(m[0],m[1]),t.lineTo(d[0],d[1]+.1),t.lineTo(c,l),t.moveTo(m[0],m[1]),t.lineTo(_[0]-.05,_[1]+.2),t.lineTo(h,f),t.moveTo(d[0],d[1]+.12),t.lineTo(_[0]-.05,_[1]+.2),t.stroke(),t.strokeStyle="#2b2a28",t.lineWidth=.05,t.beginPath(),t.moveTo(_[0]-.05,_[1]+.2),t.lineTo(_[0],_[1]),t.lineTo(_[0]-.14,_[1]-.02),t.stroke(),z(t,d[0]-.12,d[1]+.03,.24,.06,"#2b2a28"),t.fillStyle="#e9e4d8",t.beginPath(),t.arc(m[0],m[1],.07,0,Math.PI*2),t.fill(),z(t,h-.05,_[1]+.12,.26,.16,"#8a6a47"),t.fillStyle=r,t.beginPath(),t.moveTo(u[0]-.15,u[1]+.05),t.lineTo(u[0]+.12,u[1]+.05),t.lineTo(u[0]+.42,u[1]-.52),t.lineTo(u[0]+.12,u[1]-.62),t.closePath(),t.fill(),t.strokeStyle=Xe(r,-.15),t.lineWidth=.1,t.beginPath(),t.moveTo(u[0]+.3,u[1]-.5),t.lineTo(_[0]-.08,_[1]),t.stroke();const R=[u[0]+.4,u[1]-.78];t.fillStyle=s,t.beginPath(),t.arc(R[0],R[1],.14,0,Math.PI*2),t.fill(),t.fillStyle=a,t.beginPath(),t.arc(R[0]-.01,R[1]-.02,.155,Math.PI*1.02,Math.PI*1.98),t.fill(),t.fillRect(R[0]-.16,R[1]-.05,.3,.05),p(M[0],"#2b2e36")},{grainy:!0,res:1.3})}function Wm(){const n=on.r*2+.1;return rt(n,n,e=>{const t=n/2;e.strokeStyle="#26241f",e.lineWidth=.07,e.beginPath(),e.arc(t,t,on.r,0,Math.PI*2),e.stroke(),e.strokeStyle="rgba(60, 58, 52, .8)",e.lineWidth=.015;for(let i=0;i<12;i++){const r=i/12*Math.PI*2;e.beginPath(),e.moveTo(t,t),e.lineTo(t+Math.cos(r)*on.r,t+Math.sin(r)*on.r),e.stroke()}e.fillStyle="#8d8a82",e.beginPath(),e.arc(t,t,.05,0,Math.PI*2),e.fill()},{grainy:!1,res:1.3})}const pn={w:1.5,h:1.8,wheel:[.62,1.38],r:.4};function Xm(n){return rt(pn.w,pn.h,e=>{const t=Ct(n),i=fi[Math.floor(t()*fi.length)],r=ui[Math.floor(t()*ui.length)],s="#2b2a2e",a=pn.h;e.lineCap="round",e.lineJoin="round",e.strokeStyle="#3a3936",e.lineWidth=.05,e.beginPath(),e.moveTo(.4,.75),e.lineTo(.45,1.25),e.lineTo(1.05,1.25),e.lineTo(1.15,1.62),e.stroke(),e.beginPath(),e.moveTo(.4,.75),e.lineTo(.28,.72),e.stroke(),e.fillStyle="#26241f",e.beginPath(),e.arc(1.12,a-.1,.09,0,Math.PI*2),e.fill(),e.strokeStyle=s,e.lineWidth=.13,e.beginPath(),e.moveTo(.55,1.15),e.lineTo(1,1.15),e.lineTo(1.08,1.55),e.stroke(),e.fillStyle="#1f1d1a",e.beginPath(),e.ellipse(1.15,1.6,.1,.045,0,0,Math.PI*2),e.fill(),e.fillStyle=i,e.beginPath(),e.moveTo(.42,.55),e.lineTo(.72,.55),e.lineTo(.78,1.2),e.lineTo(.42,1.2),e.closePath(),e.fill(),e.strokeStyle=Xe(i,-.15),e.lineWidth=.11,e.beginPath(),e.moveTo(.6,.62),e.lineTo(.66,1),e.lineTo(.62,1.22),e.stroke();const o=un[Math.floor(t()*un.length)];e.fillStyle=o,e.fillRect(.46,.5,.26,.08),e.fillStyle=r,e.beginPath(),e.arc(.6,.36,.15,0,Math.PI*2),e.fill(),e.beginPath(),e.arc(.74,.38,.035,0,Math.PI*2),e.fill(),e.fillStyle="#1f1d1a",e.beginPath(),e.arc(.67,.34,.016,0,Math.PI*2),e.fill(),e.fillStyle=Qi[Math.floor(t()*Qi.length)],e.beginPath(),e.arc(.58,.34,.155,Math.PI*.95,Math.PI*2.02),e.lineTo(.54,.41),e.closePath(),e.fill()},{grainy:!0,res:1.3})}function qm(){const n=pn.r*2+.1;return rt(n,n,e=>{const t=n/2;e.strokeStyle="#26241f",e.lineWidth=.07,e.beginPath(),e.arc(t,t,pn.r,0,Math.PI*2),e.stroke(),e.strokeStyle="#8d8a82",e.lineWidth=.02,e.beginPath(),e.arc(t,t,pn.r-.07,0,Math.PI*2),e.stroke(),e.strokeStyle="rgba(60, 58, 52, .8)",e.lineWidth=.014;for(let i=0;i<10;i++){const r=i/10*Math.PI*2;e.beginPath(),e.moveTo(t,t),e.lineTo(t+Math.cos(r)*pn.r,t+Math.sin(r)*pn.r),e.stroke()}},{grainy:!1,res:1.3})}const ps={w:2.3,h:2};function Ym(n,e="a"){return rt(ps.w,ps.h,t=>{const i=Ct(n),r=.55,s=ps.h;Eo(t,i,e,r,s,{hand:[r+.46,s-.95],kind:["long","bun","plain"][Math.floor(i()*3)]});const a=["#2f4f6e","#3f6b5b","#8e3b2f","#5a4b6e"][Math.floor(i()*4)];t.lineCap="round",t.strokeStyle="#2b2a28",t.lineWidth=.04,t.beginPath(),t.moveTo(r+.46,s-.95),t.lineTo(1.2,s-.62),t.stroke(),t.beginPath(),t.moveTo(1.25,s-.4),t.lineTo(1.32,s-.12),t.moveTo(1.9,s-.4),t.lineTo(1.84,s-.12),t.stroke(),t.fillStyle=a,t.beginPath(),t.moveTo(1.15,s-.66),t.lineTo(2,s-.66),t.quadraticCurveTo(2.02,s-.32,1.7,s-.32),t.lineTo(1.25,s-.32),t.closePath(),t.fill(),t.beginPath(),t.moveTo(1.6,s-.66),t.quadraticCurveTo(1.68,s-1.1,2,s-.9),t.lineTo(2,s-.66),t.closePath(),t.fill(),t.fillStyle="#f2e8d4",t.beginPath(),t.arc(1.82,s-.72,.08,0,Math.PI*2),t.fill(),t.fillStyle="#26241f";for(const o of[1.32,1.84])t.beginPath(),t.arc(o,s-.1,.09,0,Math.PI*2),t.fill()},{grainy:!0,res:1.3})}const ss={w:5.4,h:2.2};function jm(){return rt(ss.w,ss.h,n=>{const e=ss.h;n.lineCap="round",n.lineJoin="round",z(n,.15,e-1.75,.42,1.75,"#d5d0c4"),z(n,.15,e-1.75,.42,.16,"#c0392f"),z(n,.22,e-1.4,.28,.32,"#3b3936"),n.fillStyle="#2f3a4a",n.beginPath(),n.moveTo(.05,e-1.82),n.lineTo(.7,e-2.05),n.lineTo(.78,e-1.95),n.lineTo(.12,e-1.72),n.closePath(),n.fill(),z(n,.4,e-1.95,.04,.2,"#8d8a82"),z(n,.7,e-.12,ss.w-.8,.12,"#8d8a82");for(let t=0;t<4;t++){const i=1+t*1.1;z(n,i+.65,e-.7,.1,.6,"#5a5a58"),n.strokeStyle="#2a2826",n.lineWidth=.05;for(const r of[i+.12,i+.86])n.beginPath(),n.arc(r,e-.32,.26,0,Math.PI*2),n.stroke();n.strokeStyle="#e6e2d8",n.lineWidth=.08,n.beginPath(),n.moveTo(i+.12,e-.32),n.lineTo(i+.42,e-.32),n.lineTo(i+.72,e-.62),n.lineTo(i+.86,e-.32),n.moveTo(i+.42,e-.32),n.lineTo(i+.32,e-.68),n.stroke(),z(n,i+.62,e-.82,.3,.16,"#c0392f"),z(n,i+.22,e-.74,.22,.05,"#2a2826")}},{grainy:!0,res:1.2})}const fa={w:2.6,h:2};function $m(n){return rt(fa.w,fa.h,e=>{const t=Ct(n),i=fa.h,r=fi[Math.floor(t()*fi.length)],s=ui[Math.floor(t()*ui.length)];e.lineCap="round";for(const c of[i-.95,i-.8,i-.65])z(e,.1,c,2.2,.09,"#3f6b5b");z(e,.1,i-.5,2.2,.08,"#3f6b5b");for(const c of[.25,2.05])z(e,c,i-1,.08,1,Ee.iron);const a=1.1,o=i-.5;e.strokeStyle="#2b2a2e",e.lineWidth=.13,e.beginPath(),e.moveTo(a,o),e.lineTo(a+.42,o),e.lineTo(a+.46,i-.05),e.stroke(),e.fillStyle="#1f1d1a",e.beginPath(),e.ellipse(a+.52,i-.04,.1,.045,0,0,Math.PI*2),e.fill(),e.fillStyle=r,e.beginPath(),e.moveTo(a-.12,o+.03),e.lineTo(a+.18,o+.03),e.lineTo(a+.14,o-.62),e.lineTo(a-.14,o-.62),e.closePath(),e.fill(),e.fillStyle=s,e.beginPath(),e.arc(a+.02,o-.8,.15,0,Math.PI*2),e.fill(),e.fillStyle=Qi[Math.floor(t()*Qi.length)],e.beginPath(),e.arc(a,o-.82,.155,Math.PI*.95,Math.PI*2.02),e.fill(),e.fillStyle="#efeadf",e.beginPath(),e.moveTo(a+.2,o-.78),e.lineTo(a+.62,o-.85),e.lineTo(a+.6,o-.32),e.lineTo(a+.2,o-.3),e.closePath(),e.fill(),e.fillStyle="rgba(60, 55, 48, .5)";for(let c=o-.75;c<o-.38;c+=.07)e.fillRect(a+.26,c,.3,.02);e.fillStyle=s,e.beginPath(),e.arc(a+.22,o-.48,.045,0,Math.PI*2),e.fill();for(const[c,l]of[[.45,1],[2.2,-1]])e.save(),e.translate(c,i-.02),e.scale(l,1),e.fillStyle="#8a8d94",e.beginPath(),e.ellipse(0,-.12,.14,.08,-.15,0,Math.PI*2),e.fill(),e.fillStyle="#6c7078",e.beginPath(),e.arc(.12,-.22,.05,0,Math.PI*2),e.fill(),e.fillStyle="#5f8a7c",e.fillRect(.08,-.19,.06,.04),e.fillStyle="#c97a5a",e.fillRect(0,-.05,.015,.05),e.fillRect(.04,-.05,.015,.05),e.restore()},{grainy:!0,res:1.3})}function Km(n){const e=Ct(n),t=document.createElement("canvas");t.width=96,t.height=40;const i=t.getContext("2d");i.scale(96,96),i.fillStyle="rgba(250, 248, 238, .95)";for(let r=0;r<4;r++)i.beginPath(),i.ellipse(.2+e()*.6,.2+e()*.07,.08+e()*.12,.022+e()*.02,(e()-.5)*.2,0,Math.PI*2),i.fill();i.fillStyle="rgba(250, 248, 238, .6)";for(let r=0;r<5;r++)i.beginPath(),i.arc(.1+e()*.8,.15+e()*.2,.012+e()*.012,0,Math.PI*2),i.fill();return t}function Jm(n){const e=Ct(n),t=document.createElement("canvas");t.width=128,t.height=24;const i=t.getContext("2d");i.fillStyle="rgba(250, 248, 238, .95)",i.beginPath(),i.moveTo(4,12),i.quadraticCurveTo(40,4+e()*3,124,11),i.quadraticCurveTo(40,19-e()*3,4,12),i.fill(),i.fillStyle="rgba(250, 248, 238, .7)";for(let r=0;r<3;r++)i.beginPath(),i.arc(20+e()*90,8+e()*8,1.5+e()*2,0,Math.PI*2),i.fill();return t}const vr=4.75,so=1.556,ao=1,Vn=so/2,ai=-Vn/2,zn=-Vn/2,Wt={lift:[0,.7],A:[.6,1.25],B:[1.2,1.85],C:[1.8,2.45],E:[2.4,2.95],fly:[2.9,3.75],drop:[3.75,4.75]},Zm=n=>n*n*(3-2*n),Si=n=>n<.5?4*n*n*n:1-(-2*n+2)**3/2,yi=([n,e],t)=>Math.max(0,Math.min(1,(t-n)/(e-n))),Qm={BL:[1,1],BR:[-1,1],TR:[-1,-1],TL:[1,-1]},eg=["BL","BR"],tg={cornerL:[[-Vn,0],[ai,0],[-Vn,zn]],cornerR:[[ai,0],[0,0],[0,zn]],middle:[[ai,0],[0,zn],[-Vn,zn]],brim:[[-Vn,zn],[0,zn],[0,-ao/2],[-Vn,-ao/2]]},ng=`
  varying vec2 vUv;
  varying vec3 vView;
  void main() {
    vUv = uv;
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    vView = view.xyz;
    gl_Position = projectionMatrix * view;
  }`,ig=`
  uniform sampler2D map;
  uniform vec3 paper;
  uniform float opacity;
  varying vec2 vUv;
  varying vec3 vView;
  void main() {
    vec3 n = normalize(cross(dFdx(vView), dFdy(vView)));
    vec3 light = normalize(vec3(-0.45, 0.6, 0.7));
    vec3 print = texture2D(map, vUv).rgb;
    vec3 colour = gl_FrontFacing ? print : mix(paper, print, 0.22);
    colour *= 0.74 + 0.34 * abs(dot(n, light));
    gl_FragColor = vec4(colour, opacity);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;class Wl{constructor(e,t){this.city=e,this.fit=t.fit,this.reverse=!1;const i=new Tn(t.canvas);i.colorSpace=Dt,i.anisotropy=8,this.map=i,this.material=new Pn({uniforms:{map:{value:i},paper:{value:new Ge("#efe6d2")},opacity:{value:1}},vertexShader:ng,fragmentShader:ig,side:xn}),this.outer=new Qt,this.inner=new Qt,this.outer.add(this.inner),e.scene.add(this.outer),this.pieces=[];for(const[a,[o,c]]of Object.entries(Qm))for(const[l,h]of Object.entries(tg)){let f=h.map(([p,R])=>[o*p,c*R]);f.reduce((p,[R,T],y)=>{const[S,v]=f[(y+1)%f.length];return p+R*v-S*T},0)<0&&(f=f.reverse());const d=f.map(([p,R])=>new B(p,R,0)),_=[];for(let p=1;p<d.length-1;p++)_.push(0,p,p+1);const M=new cn;M.setAttribute("position",new tn(new Float32Array(d.length*3),3)),M.setAttribute("uv",new tn(new Float32Array(d.flatMap(p=>[p.x/so+.5,p.y/ao+.5])),2)),M.setIndex(_);const u=new bt(M,this.material);u.castShadow=!0,u.frustumCulled=!1,this.inner.add(u),this.pieces.push({layer:a,region:l,base:d,mesh:u,folds:this.foldsFor(a,l)})}for(const a of this.pieces)a.folds.forEach((o,c)=>{const l=a.base.reduce((m,d)=>m.add(d),new B).divideScalar(a.base.length),h=this.carry(l.clone(),a.folds.slice(0,c),null),f=ql(h.clone(),o.point,o.axis,.2);o.sign=Math.sign(f.z-h.z)===o.toward?1:-1});const r=16,s=new cn;s.setAttribute("position",new tn(new Float32Array(r*3),3)),this.splash=new mc(s,new So({size:.22,map:new Tn(Lc()),transparent:!0,depthWrite:!1,color:"#f4f6f0"})),this.splash.visible=!1,this.dropDirs=Array.from({length:r},(a,o)=>{const c=Math.PI*(.15+.7*(o/(r-1))),l=2.2+o*7%5*.35;return[Math.cos(c)*l,Math.sin(c)*l]}),e.scene.add(this.splash),this.finished=!1}foldsFor(e,t){const i=eg.includes(e),r=[],s=new B(0,1,0),a=new B(1,0,0),o=new B;(e==="BR"||e==="TR")&&r.push({point:o,axis:s,toward:-1,when:Wt.A,gap:.03}),(e==="TL"||e==="TR")&&r.push({point:o,axis:a,toward:-1,when:Wt.B,gap:.05});const c=e==="BR"||e==="TL";return t==="cornerL"&&r.push({point:new B(ai,0,0),axis:new B(-Vn-ai,zn,0).normalize(),toward:i?1:-1,when:Wt.C,gap:c?.08:.04}),t==="cornerR"&&r.push({point:new B(ai,0,0),axis:new B(-ai,zn,0).normalize(),toward:i?1:-1,when:Wt.C,gap:c?.08:.04}),t==="brim"&&r.push({point:new B(0,zn,0),axis:a,toward:i?1:-1,when:Wt.E,gap:c?.1:.06}),r}carry(e,t,i){for(const r of t){const s=i==null?1:Si(yi(r.when,i));s<=0||ql(e,r.point,r.axis,(r.sign??1)*s*(Math.PI-r.gap))}return e}update(e){const t=this.city,i=t.boat;if(e>=vr)return this.finished=!0,this.outer.visible=!1,this.splash.visible=!1,i.visible=!0,i.rotation.y=0,!0;for(const x of this.pieces){const C=x.mesh.geometry.attributes.position;x.base.forEach((D,L)=>{const k=this.carry(D.clone(),x.folds,e);C.setXYZ(L,k.x,k.y,k.z)}),C.needsUpdate=!0}const r=Si(yi(Wt.A,e)),s=Si(yi(Wt.B,e)),a=Si(yi(Wt.E,e));this.inner.position.set(-ai*r,.25*s-.055*a,0);const o=t.camera,c=o.getWorldDirection(new B),l=14,h=o.position.clone().addScaledVector(c,l),f=2*l*Math.tan(o.fov/2*Math.PI/180),m=f*this.fit*1.002,d=Math.min(f*.62,f*o.aspect*.95/so),_=Si(yi(Wt.lift,e)),M=yi([Wt.A[0],Wt.E[1]],e);let u=m+(d-m)*_;u*=1+.55*Si(M);const p=h.clone();p.y+=Math.sin(e*1.6)*.06*_;let R=0;this.outer.rotation.set(-.12*Math.sin(Math.PI*_),0,0);const T=yi(Wt.fly,e),y=Si(T),S=3.56/Vn,v=new B(i.position.x,i.position.y+.55,i.position.z);if(T>0){const x=p.y;p.lerp(v,y),p.y=x+(v.y-x)*(.55*y+.45*T*T)+Math.sin(Math.PI*T)*.55,u+=(S-u)*y,R=T*Math.PI}this.outer.position.copy(p),this.outer.scale.setScalar(u),this.outer.rotation.y=R;const A=T<.5;this.outer.visible=A,i.visible=!A,A||(i.rotation.y=(T-1)*Math.PI,i.position.copy(p).add(new B(0,-.55,0)));const g=Math.max(0,e-Wt.drop[0]),E=Wt.drop[1]-Wt.drop[0];if(g>0){i.rotation.y=0;const x=i.position.y,C=0;let D,L=0;{const H=g-C,F=1-Zm(Math.max(0,(H-(E-C-.3))/.3));D=-.2*Math.exp(-3.2*H)*Math.sin(7.6*H)*F,L=.05*Math.exp(-3*H)*Math.sin(6.5*H+.6)*F}i.position.y=x+D,i.rotation.z+=L;const k=(g-C)/.6;if(this.splash.visible=!this.reverse&&k>0&&k<1,this.splash.visible){const H=this.splash.geometry.attributes.position,F=k*.6;this.dropDirs.forEach(([Q,O],ee)=>{const re=ee%2?1:-1;H.setXYZ(ee,i.position.x+re*(1.3+Math.abs(Q)*F),x+O*.8*F-4.9*F*F,i.position.z+.6)}),H.needsUpdate=!0,this.splash.material.opacity=1-k*k}}return!1}dispose(){var e;this.map.dispose(),this.material.dispose(),(e=this.splash.material.map)==null||e.dispose()}}const Xl=new nr;function ql(n,e,t,i){return Xl.setFromAxisAngle(t,i),n.sub(e).applyQuaternion(Xl).add(e)}const it={mountain:-62,far:-40,back:-22,quay:-10.6,front:-10,line:-9.3,trees:-8.4,sign:-7.6,waterBack:-4.2,boat:-2,waterMid:-.6,waterFront:1.6},Lt=.9,ti=34,yn=24;function ii(n){const e=new Tn(n.canvas);return e.colorSpace=Dt,e.anisotropy=8,e.premultiplyAlpha=!0,e}const rg=n=>{n.fragmentShader=n.fragmentShader.replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
    totalEmissiveRadiance *= diffuseColor.a;`),n.fragmentShader=n.fragmentShader.replace("#include <fog_fragment>",`
    #ifdef USE_FOG
      #ifdef FOG_EXP2
        float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
      #else
        float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
      #endif
      gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor * gl_FragColor.a, fogFactor );
    #endif`)};function Ic(n){const e=new ni({map:n,side:xn,transparent:!0,alphaTest:.004,blending:$l,blendSrc:da,blendDst:yr,blendSrcAlpha:da,blendDstAlpha:yr});return e.onBeforeCompile=rg,e}function xt(n,{shadow:e=!0,receive:t=!0}={}){const i=ii(n),r=Ic(i),s=new Vt(n.w,n.h);s.translate(n.w/2,n.h/2,0);const a=new bt(s,r);return a.castShadow=e,a.receiveShadow=t,e&&(a.customDepthMaterial=new Mc({depthPacking:rc,map:i,alphaTest:.5})),a}function Ot(n,e,t,i){return n.position.set(e,t,i),n}class sg{constructor(e,{sections:t,phone:i,gullLines:r,width:s=innerWidth,height:a=innerHeight,chart:o=null,sheet:c=null}){this.canvas=e,this.phone=i,this.renderer=new um({canvas:e,antialias:!0,alpha:!1});const l=Math.min(window.devicePixelRatio||1,2),h=i?l:Math.min(2,Math.max(l,1.5));this.renderer.setPixelRatio(h);const m=(s/a<.9?34:22)-it.front,d=a/(2*Math.tan(30/2*Math.PI/180)*m);dm(Math.round(Math.max(110,Math.min(i?200:260,d*h*1.3)))),this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=jl,this.renderer.outputColorSpace=Dt,this.scene=new Qh,this.scene.background=new Ge("#e3dcc8"),this.scene.fog=new bo("#ebe5d3",60,190),this.camera=new dn(30,1,.5,400),this.scene.add(this.camera),this.disposables=[],this.ambient=new Tf("#fffaf0",1.22),this.scene.add(this.ambient),this.sun=new yf("#fff1d8",.5),this.sun.castShadow=!0,this.sun.shadow.mapSize.set(i?2048:4096,i?2048:4096),Object.assign(this.sun.shadow.camera,{left:-30,right:30,top:18,bottom:-8,near:1,far:140}),this.sun.shadow.bias=-4e-4,this.sun.shadow.normalBias=.02,this.scene.add(this.sun,this.sun.target),this.chart=o,this.build(t,r),c&&(this.intro=new Wl(this,c)),this.prepare()}build(e,t){const i=this.scene,r=Ct(17);this.stops=[];let s=0;this.stops.push(s+10),s+=ti*.9;const a=this.phone?2:3,o=e.map((N,W)=>{const Z=Math.max(1,Math.ceil(N.people.length/a)),q=ti+Math.max(0,Z-2)*9,j=s+q/2;return s+=q,this.stops.push(j),{section:N,centre:j,length:q,lines:Z,k:W}});s+=ti*.5,this.stops.push(s+6);const c=s+ti;this.length=c;const l=wm();this.skyMaterial=new ri({map:ii(l),fog:!1});const h=new bt(new Vt(l.w,l.h),this.skyMaterial);h.geometry.translate(l.w/2,l.h/2,0),h.geometry.translate(-8,-4.5,0),h.scale.setScalar(16),h.position.set(0,10,-160),this.camera.add(h);const f=Ot(xt(Nl(60),{receive:!1}),c*.38-75,0,it.mountain);f.scale.set(2.5,3.1,1),i.add(f);const m=Ot(xt(Nl(50),{receive:!1}),c*.9-60,-1,it.mountain-6);m.scale.set(2.4,2.2,1),i.add(m);const d=new bt(new Vt(c+120,3),new ni({color:"#dcd2b9"}));d.position.set(c/2,Lt-1.5,it.quay),d.receiveShadow=!0,i.add(d);const _=new bt(new Vt(c+120,.18),new ni({color:"#a89f88"}));_.position.set(c/2,Lt-.05,it.quay+.05),i.add(_);const M=["Ivirtivik","Dépanneur","Boulangerie","Fleuriste"],u=Array.from({length:16},(N,W)=>gm(W*7.31+1.2,W%3===1?M[(W-1)/3]:null)),R=["maple","birch","maple","spruce","poplar","linden","maple","birch","linden","maple","poplar","maple"].map((N,W)=>oa(W*3.7+.4,N==="poplar"?5.4:N==="spruce"?4.6:3.7+W%3*.55,N)),T=_m(),y=new Map;this.lights=[];const S=(N,W,Z,q,j,he,ue=0)=>{const Le=[];let Pe=W;for(;Pe<Z;){const nt=u[Math.floor(r()*u.length)],ct=nt.w*q,Pt=he.find(pt=>Pe+ct>pt[0]&&Pe<pt[1]);if(Pt){Pe=Pt[1]+.2;continue}const Qe=xt(nt),ht=!nt.shop&&r()<.5;if(Qe.scale.set(ht?-q:q,q,1),Ot(Qe,ht?Pe+ct:Pe,(N===it.back?this.backY:Lt)-.02,N+r()*.3),i.add(Qe),!y.has(nt)){const pt=new Tn(km(nt,y.size*3.7+1).canvas);pt.colorSpace=Dt,y.set(nt,pt)}const je=new bt(Qe.geometry,new ri({map:y.get(nt),transparent:!0,blending:xr,depthWrite:!1,opacity:0}));je.position.copy(Qe.position),je.position.z+=.03,je.scale.copy(Qe.scale),je.visible=!1,i.add(je),this.lights.push({mesh:je,at:.05+r()*.65}),Le.push({x:Pe,w:ct,art:nt,scale:q,mirror:ht}),Pe+=ct+r()*j+(r()<ue?1.6+r()*1.6:0)}return Le},v={clock:[2.4,2.6,[.3,.7]],habitat:[2.3,2.6,[0,1]],skyline:[1.8,2.6,[.15,.85]],biosphere:[2.4,2.6,[0,1]],stadium:[2.5,2.6,[.1,.9]],silo:[2,2.6,[.1,.9]],refinery:[1.75,2.6,[.1,.95]],port:[1.6,2.6,[.1,.9]],station:[1.5,2.6,[.05,.95]],liftBridge:[1.25,2.6,[.28,.72]],bridge:[2.1,.4,null]},A=["habitat","liftBridge","skyline","refinery","biosphere","port","stadium","station","silo"],g=[["clock",this.stops[0]+14]];o.forEach((N,W)=>{g.push([A[2*W%A.length],N.centre]),g.push([A[(2*W+1)%A.length],N.centre+N.length/2+4])}),g.push(["bridge",c-ti*.35]);const E=[];this.backY=2.6;const x=new Ge("#3b372e");this.smoke=[],this.lifts=[],this.noisy=[],g.forEach(([N,W],Z)=>{if(!Number.isFinite(W))return;const[q,j,he]=v[N],ue=bm(N),Le=xt(ue,{receive:!1});Le.material.emissive=x,Le.scale.setScalar(q);const Pe=W-ue.w*q/2,nt=it.far-Z%3*.5;Ot(Le,Pe,j,nt),i.add(Le),he&&E.push([Pe+ue.w*q*he[0]-.5,Pe+ue.w*q*he[1]+.5]);const ct=(Pt,Qe)=>[Pe+Pt*q,j+(ue.h-Qe)*q];if((N==="refinery"||N==="port")&&this.noisy.push(W),N==="refinery")for(const[Pt,Qe,ht]of Dc.filter((je,pt)=>pt%2===1||pt===4)){const[je,pt]=ct(Pt+ht/2,Qe);this.smoke.push({x:je,y:pt,z:nt+.1,scale:q})}if(N==="liftBridge"){const Pt=Lm(),Qe=xt(Pt,{receive:!1});Qe.material.emissive=x,Qe.scale.setScalar(q);const[ht,je]=ct(qn.from,qn.deckBottom);Ot(Qe,ht,je,nt+.05),i.add(Qe),this.lifts.push({mesh:Qe,y:je,rise:qn.rise*q,phase:Z*7})}});const C=[ha(3),ha(5),ha(8)],D=C.map(N=>{const W=new Tn(N.canvas);return W.colorSpace=Dt,W});this.puffs=[],this.smoke.forEach((N,W)=>{for(let Z=0;Z<8;Z++){const q=C[(W+Z)%C.length],j=new ri({map:D[(W+Z)%D.length],transparent:!0,depthWrite:!1,opacity:0}),he=new Vt(q.w,q.h);he.translate(0,q.h/2,0);const ue=new bt(he,j);ue.renderOrder=1,i.add(ue),this.puffs.push({mesh:ue,source:N,offset:Z/8+W*.13,speed:.07+W%3*.012})}});const L=new bt(new Vt(c+120,this.backY+3),new ni({color:"#cfc5ab"}));L.position.set(c/2,(this.backY-3)/2+.2,it.back-.4),L.receiveShadow=!0,i.add(L);const k=c-ti*.95,H=2.3,F=xt(Cm(),{receive:!1});F.scale.setScalar(H),i.add(Ot(F,k-2*H,2.6,it.far+1));const Q=Rm();this.wheel=xt(Q,{receive:!1}),this.wheel.geometry.translate(-Q.w/2,-Q.h/2,0),this.wheel.scale.setScalar(H),i.add(Ot(this.wheel,k,2.6+(4.4-.55)*H,it.far+.9)),E.push([k-3.4*H,k+3.4*H]),S(it.back,-20,c+30,1.2,1.6,E);const O=N=>/land|territ|autochton|indig/i.test(`${N.section.label} ${N.section.title||""}`);this.landStation=o.find(O)??null;const ee=this.landStation??o[1]??o[0],re=[],be=Fm();if(re.push({art:be,x:this.stops[0]+8.5}),ee){const N=Om();re.push({art:N,x:ee.centre+ee.length/2-7.5})}const ze=[];for(const N of re)i.add(Ot(xt(N.art),N.x,Lt-.02,it.front+.1)),ze.push([N.x-.15,N.x+N.art.w+.15]);const Je=[oa(51.3,4.6,"linden"),oa(57.9,5,"maple")];i.add(Ot(xt(Je[0]),this.stops[0]+8.5-2.2,Lt-.05,it.front+.05)),i.add(Ot(xt(Je[1]),this.stops[0]+8.5+4.9,Lt-.05,it.front+.05)),ze[0][0]-=2.4,ze[0][1]+=1.6;const st=S(it.front,-20,c+30,1,.25,ze,.22),lt=[],ne=o.map(N=>[N.centre-N.lines*(this.phone?4.5:9.5)/2-1,N.centre+N.lines*(this.phone?4.5:9.5)/2+1]);for(let N=-15;N<c+25;N+=3+r()*5){if(ne.some(([q,j])=>N>q-8&&N<j)||ze.some(([q,j])=>N>q-3.2&&N<j))continue;const W=r()<.75?R[Math.floor(r()*R.length)]:T,Z=it.trees+r()*.4;i.add(Ot(xt(W),N,Lt-.05,Z)),W===T&&lt.push([N+.45,Lt-.05+4.2-.62,Z+.05])}this.people=[],this.peopleTextures=[];const se=N=>{const W=[N("a"),N("b")],Z=W.map(q=>ii(q));return this.peopleTextures.push(...Z),{arts:W,maps:Z}},_e=(N,W,{speed:Z,x:q,z:j,size:he,bike:ue=null})=>{const Le=xt(N.arts[0],{receive:!1});Le.material.map.dispose(),Le.material.map=N.maps[0],Le.customDepthMaterial.map=N.maps[0],Le.geometry.translate(-W/2,0,0);const Pe=new Qt;Pe.add(Le);const nt=[];if(ue)for(const[ct,Pt]of ue.spots){const Qe=xt(ue.art,{receive:!1});Qe.geometry.translate(-ue.art.w/2,-ue.art.h/2,0),Qe.position.set(ct-ue.sheet.w/2,ue.sheet.h-Pt,ue.z??-.02),Pe.add(Qe),nt.push(Qe)}Pe.position.set(q,Lt-.03,j),i.add(Pe),this.people.push({group:Pe,mesh:Le,maps:N.maps,wheels:nt,wheelR:(ue==null?void 0:ue.r)??1,speed:Z,x:q,size:he,step:(ue==null?void 0:ue.step)??(Math.abs(Z)>1.5?1.7:2.6+r()*.8)})},Ie=c+40,Re=["plain","elder","hijab","kid","beard","jogger","long","backpack","bun","hijab","elder","long","kid","beard","bun"];Re.forEach((N,W)=>{const Z=W*2.71+3,q=W%2?-1:1,j=N==="jogger"?2.2:N==="elder"?.55:N==="kid"?.95:.75+r()*.4,he=N==="kid"?.64+r()*.08:.9+r()*.16;_e(se(ue=>Hl(Z,ue,{kind:N})),_r.w,{speed:q*j,x:-20+W/Re.length*Ie+r()*6,z:-7.9+W%3*.07,size:he})});const Ye=Xm(8.8);_e({arts:[Ye,Ye],maps:[ii(Ye),null].map((N,W,Z)=>N??Z[0])},pn.w,{speed:-.8,x:Ie*.38,z:-7.82,size:.95,bike:{art:qm(),sheet:pn,spots:[pn.wheel],r:pn.r,z:.02,step:0}}),_e(se(N=>Ym(6.4,N)),ps.w,{speed:.7,x:Ie*.62,z:-7.8,size:.95});for(let N=0;N<2;N++)_e(se(W=>Gm(N*5.3+4,W)),ds.w,{speed:(N?-1:1)*.85,x:30+N*Ie*.5,z:-7.75,size:.95});const ut=Wm();for(let N=0;N<3;N++)_e(se(W=>Hm(N*3.9+2,W)),on.w,{speed:(N===1?-1:1)*(2.6+r()*.8),x:N/3*Ie,z:-7.7-N*.05,size:.95,bike:{art:ut,sheet:on,spots:[on.back,on.front],r:on.r,step:1.4}});this.peopleSpan=Ie;const He=re[0];i.add(Ot(xt(jm(),{receive:!1}),this.stops[0]-.8,Lt-.03,it.trees+.3)),i.add(Ot(xt($m(4.2),{receive:!1}),He.x+us.w+.4,Lt-.03,it.trees+.3)),[[us.windowX+.35,11.3,!1],[us.windowX+1.25,12.9,!0]].forEach(([N,W,Z])=>{const q=Hl(W,"stand",{cup:Z}),j=xt(q,{receive:!1});j.geometry.translate(-1.2/2,0,0),j.scale.set(-.98,.98,1),i.add(Ot(j,He.x+N,Lt+.05,it.front+.35))});const ft=new Tn(zm());ft.colorSpace=Dt,this.glows=lt.map(([N,W,Z])=>{const q=new bt(new Vt(4.2,4.2),new ri({map:ft,transparent:!0,blending:xr,depthWrite:!1,opacity:0,fog:!1}));return q.position.set(N,W,Z),q.visible=!1,i.add(q),q});const U=Vm(yn),Ve=new Tn(U.canvas);Ve.colorSpace=Dt,Ve.wrapS=Tr;const We=Math.ceil((c+200)/yn)*yn;Ve.repeat.set(We/yn,1),this.riverGlow=[[-7.3,-.5,1],[-4.1,-.55,.7]].map(([N,W,Z])=>{const q=new bt(new Vt(We,U.h),new ri({map:Ve,transparent:!0,blending:xr,depthWrite:!1,opacity:0}));return q.geometry.translate(We/2,U.h/2,0),q.position.set(-100,W,N),q.visible=!1,i.add(q),{mesh:q,k:Z}}),this.cards=[],this.reveal=[],o.forEach(N=>{const{section:W,centre:Z}=N,q=W.people,j=[];for(let ht=0;ht<q.length;ht+=a)j.push(q.slice(ht,ht+a));j.length||j.push([]);const he=this.phone?.6:1.2;let ue=N.k*5;const Le=j.map(ht=>ht.map(je=>(ue+=1,Sm(je.name,je.role,(ue*3+N.k)%5,ue*1.37+2)))),Pe=Le.map(ht=>ht.reduce((je,pt)=>je+pt.w,0)+(ht.length+1)*.5),nt=Pe.reduce((ht,je)=>ht+je,0)+(j.length-1)*he;let ct=Z-nt/2;Le.forEach((ht,je)=>{const pt=Pe[je],jn=(je%2?4.9:4.4)+Lt+(this.phone?je%2*1.6:0),Pi=.35+pt*.03,Sn=$t=>[ct+pt*$t,jn-Pi*4*$t*(1-$t)],di=Array.from({length:24},($t,Dn)=>new B(...Sn(Dn/23),it.line)),qt=new bt(new To(new xc(di),48,.025,5),new ni({color:"#5b4f42"}));qt.castShadow=!0;const Yt=new Qt;Yt.add(qt);for(const $t of[0,1]){const Dn=new bt(new rr(.12,jn-Lt+.3,.12),new ni({color:Ee.iron}));Dn.position.set(Sn($t)[0],(jn+Lt)/2+.1,it.line-.05),Dn.castShadow=!0,Yt.add(Dn)}let jt=ct+.5;ht.forEach(($t,Dn)=>{const ys=(jt+$t.w/2-ct)/pt,[Ts,Es]=Sn(ys),w=xt($t);w.geometry.translate(-$t.w/2,-$t.h+.05,0);const V=new Qt;V.position.set(Ts,Es+.02,it.line+.04),V.add(w),Yt.add(V);const $=["unroll","drop","flip","pop"][(this.cards.length*3+N.k)%4];this.cards.push({pivot:V,anim:$,baseY:V.position.y,phase:r()*6,speed:.9+r()*.5,revealAt:N.k+1-.32+je*.05+Dn*.06}),jt+=$t.w+.5});const Ln=new Qt;Ln.position.set(0,Lt,it.line),Yt.position.set(0,-Lt,9.3),Ln.add(Yt),i.add(Ln),this.reveal.push({object:Ln,at:N.k+1-.5+je*.05}),ct+=pt+he});const Pt=ym(W.number,W.label),Qe=Ot(xt(Pt),Z-nt/2-Pt.w-.8,Lt-.05,it.sign);i.add(Qe),N.sign={x:Qe.position.x+Pt.w/2,top:Lt-.05+Pt.h},this.reveal.push({object:Qe,at:N.k+1-.58})}),this.stations=o,this.waves=[];const tt=Math.ceil((c+200)/yn)*yn,ve=({colour:N,y:W,z:Z,height:q,amp:j,length:he,glints:ue,foam:Le,streaks:Pe,flow:nt,seed:ct})=>{const Pt=Am(yn,{colour:N,height:q,amp:j,length:he,glints:ue,foam:Le,streaks:Pe,seed:ct}),Qe=ii(Pt);Qe.wrapS=Tr,Qe.repeat.set(tt/yn,1);const ht=new Vt(tt,q);ht.translate(tt/2,q/2,0);const je=new bt(ht,Ic(Qe));je.receiveShadow=Z<it.boat,je.position.set(-100,W,Z),i.add(je);const pt=new bt(new Vt(tt,30),new ni({color:N}));pt.position.set(-100+tt/2,W-15+.02,Z-.02),pt.receiveShadow=je.receiveShadow,i.add(pt),this.waves.push({mesh:je,map:Qe,y:W,flow:nt,phase:Z,under:pt})},[dt,Ce,oe,P]=Ee.river;ve({colour:dt,y:-.68,z:-7.4,height:1.4,amp:.08,length:3.2,glints:0,streaks:70,flow:.12,seed:4}),ve({colour:Ce,y:-1.6,z:it.waterBack,height:2.2,amp:.16,length:2.4,glints:40,foam:.08,flow:.22,seed:1}),ve({colour:oe,y:-1.6,z:it.waterMid,height:2,amp:.22,length:2,glints:55,foam:.18,flow:.4,seed:2}),ve({colour:P,y:-2.6,z:it.waterFront,height:1.4,amp:.26,length:2.6,glints:60,foam:.3,flow:.65,seed:3}),this.boat=new Qt;const b=Tm(this.chart),G=xt(b);G.geometry.translate(-b.w/2,-b.waterline,0),G.material.emissive=new Ge("#4a4337"),G.receiveShadow=!1,G.castShadow=!1,this.boat.add(G),this.boatY=.13,this.boat.position.set(this.stops[0],this.boatY,it.boat),i.add(this.boat);const te=Bm(Ee.river[1]);this.lap=xt(te,{shadow:!1,receive:!1}),this.lap.geometry.translate(-te.w/2,-te.h,0),i.add(this.lap);const ae=[1,2,3].map(N=>{const W=new Tn(Jm(N));return W.colorSpace=Dt,W}),Y=[1,2].map(N=>{const W=new Tn(Km(N));return W.colorSpace=Dt,W});this.foam=Array.from({length:110},(N,W)=>{const Z=W%6===0,q=new bt(new Vt(1,Z?40/96:24/128),new ri({map:Z?Y[W%2]:ae[W%3],transparent:!0,depthWrite:!1,opacity:0}));return q.visible=!1,i.add(q),{mesh:q,blob:Z,born:-1}}),this.foamStrokes=this.foam.filter(N=>!N.blob),this.foamBlobs=this.foam.filter(N=>N.blob),this.foamNext=0,this.blobNext=0,this.foamAt=null,this.sailTip=new B(0,b.tip-.02,.05);const Te=Pm();this.ships=[0,.27,.55,.8].map(N=>{const W=xt(Te);return W.scale.set(-.85,.85,1),i.add(Ot(W,0,-.75,-6.6)),{mesh:W,offset:N,w:Te.w*.85}});const de=this.landStation??o[0];if(this.turtles=[],de){const N=this.phone?.68:1.05,W=new Qt,Z=Nm(),q=xt(Z,{receive:!1});W.add(q);const j=Im(),he=Um(),ue=ii(j),Le=ii(he),Pe=new Ge("#1c1a15"),nt=({x:je,y:pt,z:jn,scale:Pi,tilt:Sn,delay:di})=>{const qt=new Qt,Yt=xt(j,{receive:!1});Yt.material.map.dispose(),Yt.material.map=ue,Yt.customDepthMaterial.map=ue,Yt.material.emissive=Pe;const jt=xt(he,{receive:!1});jt.material.map.dispose(),jt.material.map=Le,jt.customDepthMaterial.map=Le,jt.material.emissive=Pe,jt.geometry.translate(-1.02,-.26,0);const Ln=new B(Gl.x+.12,ro.h-Gl.y,-.02);return jt.position.copy(Ln),qt.add(Yt,jt),qt.position.set(je,pt,jn),qt.scale.setScalar(Pi),qt.rotation.z=Sn,W.add(qt),this.turtles.push({head:jt,socket:Ln,out:1,delay:di,phase:di*9,hiddenAt:-1/0}),qt},ct=gr.h-gr.top,Pt=ro.h-1.06;nt({x:.85,y:ct-Pt+.02,z:.02,scale:1,tilt:0,delay:.15}),nt({x:1.25,y:ct+.62,z:.05,scale:.66,tilt:-.07,delay:0});const Qe=de.centre+(this.phone?2.7:7.8);W.scale.setScalar(N);const ht=.3-(gr.h-.64)*N;W.position.set(Qe,ht,-3.3),i.add(W),this.raft={group:W,x:Qe+2.1*N,y:ht,reach:this.phone?2.5:3.8,half:gr.w*N/2}}this.clouds=[];const we=(N,{z:W,y:Z,s:q,x:j,speed:he,tone:ue})=>{const Le=xt(N,{shadow:!1,receive:!1});Le.material.emissive=new Ge(ue),Le.scale.setScalar(q),i.add(Ot(Le,0,Z,W)),this.clouds.push({mesh:Le,x:j,y:Z,speed:he,tone:ue,phase:r()*6})};for(let N=0;N<6;N++)we(Vl(N*5.1+2,{flat:!0}),{z:-118-r()*8,y:15+r()*6,s:2.6+r()*1.2,x:N/6*(c+160)-50+r()*20,speed:.07+r()*.04,tone:"#6a6455"});for(let N=0;N<7;N++)we(Vl(N*3.3+1),{z:-76-r()*8,y:17+r()*8,s:2+r()*1.3,x:N/7*(c+160)-40+r()*14,speed:.13+r()*.1,tone:"#77715f"});const Se=o.length?o[o.length-1].centre+o[o.length-1].length/2-6:c-ti;this.snowCaps=new ni({color:"#fbf8f1",transparent:!0,opacity:0});for(const N of st){if(N.x<Se-ti*1.5)continue;const W=new bt(new Vt(N.w+.25,.22),this.snowCaps);W.position.set(N.x+N.w/2,Lt-.02+N.art.roof*N.scale+.08,it.front+.35),i.add(W)}const ie=this.phone?700:1400,K=new Float32Array(ie*3);this.flakeSpeed=new Float32Array(ie);for(let N=0;N<ie;N++)K.set([(r()-.5)*110,r()*30-2,-12+r()*22],N*3),this.flakeSpeed[N]=.6+r()*.9;const fe=new cn;fe.setAttribute("position",new tn(K,3));const me=new Tn(Lc());this.snow=new mc(fe,new So({size:.6,map:me,transparent:!0,opacity:0,depthWrite:!1,color:"#ffffff",fog:!1})),this.snow.visible=!1,i.add(this.snow);const le=["stand","fold","land","up","mid","down"];this.gullFrames=Object.fromEntries(le.map(N=>[N,Em(N)])),this.gullTextures=Object.fromEntries(Object.entries(this.gullFrames).map(([N,W])=>[N,ii(W)]));const Me=xt(this.gullFrames.stand);Me.geometry.translate(-this.gullFrames.stand.w/2,0,0),this.gull=new Qt,this.gull.add(Me),this.gullMesh=Me,this.gullSize=.8,Me.material.emissive=new Ge("#2a2620"),i.add(this.gull);const I=this.landStation??o[Math.min(2,o.length-1)];this.gullHome=I?new B(I.sign.x+.2,I.sign.top+.02,it.sign+.05):new B(0,-50,0),this.gullAway=this.gullHome.clone().add(new B(-16,11,0)),this.gullState={on:!!(t!=null&&t.length&&I),boardAt:I?I.k+1-.08:1/0,signAt:I?I.k+1-.58+.1:1/0,where:"away",from:this.gullAway.clone(),start:-1,length:1,landed:-1,face:1},this.gull.visible=!1}resize(e,t){this.width=e,this.height=t,this.renderer.setSize(e,t,!1),this.camera.aspect=e/t,this.camera.updateProjectionMatrix()}boatX(e){const t=this.stops,i=Math.max(0,Math.min(t.length-2,Math.floor(e))),r=Math.max(0,Math.min(1,e-i)),s=Math.max(0,Math.min(1,(r-.14)/.72));return t[i]+(t[i+1]-t[i])*s*s*(3-2*s)}update(e,t,{calm:i,introTime:r=null}){const s=this.stops.length-1,a=this.boatX(e),o=this.width/this.height<.9,c=Math.max(0,Math.min(1,e-(s-1))),l=c*c*(3-2*c),h=o?34:22,m=h+((o?90:46)-h)*l,d=o?.6:4,_=a+d+(this.length*.6-a-d)*l*.7,M=(o?4.6:4.4)+l*(o?6:5);this.camera.position.set(_,M,m),this.camera.lookAt(_,M+.6+l*1.5,-10),this.scene.fog.near=60+l*40,this.scene.fog.far=190+l*100,this.sun.position.set(_-26,22,18),this.sun.target.position.set(_,0,-10);const u=30+l*60;Object.assign(this.sun.shadow.camera,{left:-u,right:u,top:18+l*20,bottom:-10}),this.sun.shadow.camera.updateProjectionMatrix();const p=i?0:Math.sin(t*1.6)*.035,R=i?0:Math.sin(t*1.25+.4)*.07;this.boat.position.set(a,this.boatY+R,it.boat),this.boat.rotation.z=p,this.lap.position.set(a,this.boatY+R+.3+.12,it.boat+.4);const T=this.lastBx==null||i?0:Math.abs(a-this.lastBx)/Math.max(.001,Math.min(.1,t-(this.lastTime??t))||1/60);if(this.lastBx=a,!i){this.foamAt==null&&(this.foamAt=a);const v=Math.sign(a-this.foamAt)||1;for(;Math.abs(a-this.foamAt)>.16&&T>.5;){this.foamAt+=v*.16;const A=Math.min(1.4,T*.32);for(const g of[1,-1]){const E=this.foamStrokes[this.foamNext++%this.foamStrokes.length];Object.assign(E,{born:t,side:g,dir:v,rate:A,x:this.foamAt-v*1.5,y:this.boatY+.31,life:1.5+Math.random()*.4,len:.42+Math.random()*.2})}if(Math.random()<.5){const g=this.foamBlobs[this.blobNext++%this.foamBlobs.length];Object.assign(g,{born:t,side:0,dir:v,rate:0,x:this.foamAt-v*(1.45+Math.random()*.3),y:this.boatY+.3+(Math.random()-.5)*.06,life:.7+Math.random()*.4,len:.5+Math.random()*.3})}}T<=.5&&(this.foamAt=a)}for(const v of this.foam){const A=v.born<0?1/0:t-v.born;if(i||A>v.life){v.mesh.visible=!1;continue}const g=A/v.life,E=v.rate*A;v.mesh.visible=!0;const x=v.side>0,C=v.side?x?-Math.min(1.4,E*2):Math.min(.8,E*1.1):0;v.mesh.position.set(v.x-A*.1,v.y+Math.sin(t*1.25+v.x)*.025,it.boat+.42+C);const D=v.len*(v.side?1:.7+g*.6);v.mesh.scale.set(D,D,1),v.mesh.rotation.z=0;let L=v.side?1-(x?-C/1.4:C/.8)**2*.85:1;const k=v.mesh.position.x,H=F=>Math.max(0,Math.min(1,F/.7));if(this.raft&&(L*=H(Math.abs(k-this.raft.x)-this.raft.half)),x)for(const F of this.ships){const Q=F.mesh.position.x,O=Q-F.w;L*=H(k<O?O-k:k>Q?k-Q:0)}v.mesh.material.opacity=Math.min(1,A/.12)*(1-g)**1.2*.8*Math.max(0,L)}for(const v of this.waves){i||(v.map.offset.x=t*v.flow/yn%1);const A=i?0:Math.sin(t*.8+v.phase)*.05;v.mesh.position.y=v.y+A,v.under.position.y=v.y-15+.02+A}this.wheel&&!i&&(this.wheel.rotation.z=-t*.06);for(const v of this.ships){const A=this.length+60,g=((v.offset*A-t*.55)%A+A)%A-30;v.mesh.position.x=g}for(const v of this.lifts){const A=i?0:(t+v.phase)%44/44,g=A<.3?0:A<.42?(A-.3)/.12:A<.7?1:A<.82?1-(A-.7)/.12:0;v.mesh.position.y=v.y+v.rise*g*g*(3-2*g)}for(const v of this.puffs){const A=i?v.offset%1:(t*v.speed+v.offset)%1,g=v.source.scale;v.mesh.position.set(v.source.x+A*3.2*g,v.source.y+.1+A*3.4*g,v.source.z+A*.2),v.mesh.scale.setScalar(g*(.3+A*.85)),v.mesh.material.opacity=Math.min(1,A/.06)*(1-A)**1.6*.9}for(const v of this.people){const A=Math.sign(v.speed),g=i?0:t*v.speed,E=((v.x+g+20)%this.peopleSpan+this.peopleSpan)%this.peopleSpan-20,x=i?0:Math.floor(Math.abs(g)*v.step)%2,C=v.maps[x];v.mesh.material.map!==C&&(v.mesh.material.map=C,v.mesh.customDepthMaterial.map=C),v.group.position.x=E,v.group.position.y=Lt-.03+(v.wheels.length||i?0:Math.abs(Math.sin(Math.abs(g)*v.step*Math.PI))*.035),v.group.scale.set(A*v.size,v.size,1);for(const D of v.wheels)D.rotation.z=-Math.abs(g)/v.wheelR}for(const v of this.clouds){const A=this.length+200;v.mesh.position.x=((v.x+(i?0:t*v.speed))%A+A)%A-60,v.mesh.position.y=v.y+(i?0:Math.sin(t*.08+v.phase)*.4)}if(this.raft){const v=Math.abs(a-this.raft.x)<this.raft.reach||t-(this.pokedAt??-1/0)<2.2,A=i?1:Math.min(.1,Math.max(0,t-(this.turtleTime??t)));this.turtleTime=t;for(const g of this.turtles){v&&(g.hiddenAt=t);const E=t-g.hiddenAt;let x=v||E<1.4+g.delay*4?0:E<2.6+g.delay*4?.35:1;i?g.out=v?0:1:x<g.out?g.out=Math.max(x,g.out-A*(3.2+g.delay*4)):g.out=Math.min(x,g.out+A*.7);const C=g.out*g.out*(3-2*g.out),D=i?0:Math.sin(t*.9+g.phase)*.06*C-(Math.sin(t*.23+g.phase)>.85?.12*C:0);g.head.position.set(g.socket.x+(1-C)*.88,g.socket.y-(1-C)*.05,g.socket.z),g.head.rotation.z=D-(1-C)*.05}this.raft.group.position.y=this.raft.y+(i?0:Math.sin(t*.8-3.3)*.05),this.raft.group.rotation.z=i?0:Math.sin(t*.6)*.012}const y=Math.max(0,Math.min(1,(e-(s-1)-.12)/.6));if(y!==this.lastNight){this.lastNight=y;const v=y*y*(3-2*y);this.ambient.intensity=1.22-.6*v,this.ambient.color.set("#fffaf0").lerp(this.duskTint??(this.duskTint=new Ge("#b9c3e6")),v),this.sun.intensity=.5-.4*v,this.scene.background.set("#e3dcc8").lerp(this.duskSky??(this.duskSky=new Ge("#5d6684")),v),this.scene.fog.color.set("#ebe5d3").lerp(this.duskFog??(this.duskFog=new Ge("#6d7590")),v),this.skyMaterial.color.set("#ffffff").lerp(this.duskSkyTint??(this.duskSkyTint=new Ge("#68708f")),v);for(const A of this.clouds)A.mesh.material.emissive.set(A.tone).multiplyScalar(1-.75*v);for(const A of this.lights){const g=Math.max(0,Math.min(1,(y-A.at)/.18));A.mesh.visible=g>.001,A.mesh.material.opacity=g*.95}for(const A of this.glows)A.visible=v>.05,A.material.opacity=Math.max(0,(v-.15)/.85)*.9;for(const A of this.riverGlow)A.mesh.visible=v>.2,A.mesh.material.opacity=Math.max(0,(v-.3)/.7)*A.k}for(const v of this.riverGlow)v.mesh.visible&&!i&&(v.mesh.material.map.offset.x=t*.05/yn%1);const S=Math.max(0,Math.min(1,(e-(s-1)-.25)/.55));if(this.snowCaps.opacity=S,this.snow.visible=S>.01,this.snow.visible){this.snow.material.opacity=.9*S,this.snow.position.set(_,0,0);const v=this.snow.geometry.attributes.position,A=i?0:Math.min(this.lastTime!=null?t-this.lastTime:0,.1);for(let g=0;g<v.count;g++){let E=v.getY(g)-this.flakeSpeed[g]*A;E<-2&&(E+=30),v.setY(g,E),v.setX(g,v.getX(g)+Math.sin(t*.7+g)*A*.3)}v.needsUpdate=!0}this.lastTime=t;for(const v of this.reveal){const A=Math.max(0,Math.min(1,(e-v.at)/.2)),g=A-1,E=i?A>0?1:0:1+2.6*g*g*g+1.6*g*g;v.object.visible=E>.002,v.object.rotation.x=0,v.object.scale.y=Math.max(.002,E)}for(const v of this.cards){const A=v.anim==="drop"?.2:v.anim==="unroll"?.12:.15;let g=Math.max(0,Math.min(1,(e-v.revealAt)/A));i&&(g=g>0?1:0);const E=1-(1-g)**3,x=v.pivot;x.visible=g>0;let C=0;if(x.scale.set(1,1,1),x.rotation.y=0,x.position.y=v.baseY,v.anim==="unroll")x.scale.y=Math.max(.001,g);else if(v.anim==="pop"){const D=g<1?1+2.4*(g-1)**3+1.4*(g-1)**2:1;x.scale.set(Math.max(.001,D),Math.max(.001,D),1)}else v.anim==="flip"?x.rotation.y=(1-E)*Math.PI*.5:v.anim==="drop"&&(x.position.y=v.baseY+(1-E)*2.4,C=(1-g)*.35*Math.sin(g*14));x.rotation.z=(i?0:Math.sin(t*v.speed+v.phase)*.05)+C}this.gullState.on&&this.updateGull(e,t,i),this.intro&&this.intro.update(r??1/0),this.renderer.render(this.scene,this.camera)}prepare(){const e=this.renderer;this.scene.traverse(i=>{var r;(r=i.material)!=null&&r.map&&e.initTexture(i.material.map)}),Object.values(this.gullTextures||{}).forEach(i=>e.initTexture(i)),(this.peopleTextures||[]).forEach(i=>e.initTexture(i));const t=[];this.scene.traverse(i=>{i.visible||(t.push(i),i.visible=!0)}),e.compile(this.scene,this.camera),t.forEach(i=>{i.visible=!1})}startLeaving(e){this.intro||(this.intro=new Wl(this,e),this.prepare()),this.intro.reverse=!0,this.leaving=!0}gullTarget(e){const t=this.gullState;return this.leaving?"away":e>=t.boardAt?"boat":e>=t.signAt?"sign":"away"}gullPoint(e){return e==="boat"?this.boat.localToWorld(this.sailTip.clone()):e==="sign"?this.gullHome.clone():this.gullAway.clone()}updateGull(e,t,i){const r=this.gullState,s=performance.now()/1e3,a=this.gullTarget(e),o=this.gullSize;if(a!==r.where){r.from=this.gull.visible?this.gull.position.clone():this.gullAway.clone();const d=this.gullPoint(a);r.length=Math.max(2.2,Math.min(3.4,1.6+r.from.distanceTo(d)*.08)),r.face=d.x>=r.from.x?1:-1,r.where=a,r.start=i?s-r.length:s,r.landed=-1}const c=this.gullPoint(r.where),l=Math.min(1,(s-r.start)/r.length);let h="stand",f=1;if(l<1){const d=Math.min(4.5,2.4+r.from.distanceTo(c)*.1),_=new B((r.from.x+c.x)/2,Math.max(r.from.y,c.y)+d,(r.from.z+c.z)/2),M=l<.15?(l/.15)**2*.1:.1+.9*(1-(1-(l-.15)/.85)**2.2),u=r.from.clone().lerp(_,M),p=_.clone().lerp(c,M);this.gull.position.copy(u.lerp(p,M)),r.where==="away"?h=["up","mid","down","mid"][Math.floor(t*9)%4]:l<.1?h="land":l<.7?h=l>.38&&l<.52?"mid":["up","mid","down","mid"][Math.floor(t*9)%4]:l<.9?h=Math.floor(t*5)%2?"land":"up":h="land",this.gull.visible=!0}else if(this.gull.position.copy(c),r.where==="away")this.gull.visible=!1;else{this.gull.visible=!0,r.landed<0&&(r.landed=i?s-1:s);const d=s-r.landed;h=d<.18?"land":d<.45?"fold":"stand",d<.6&&!i&&(f=1-.09*Math.sin(Math.min(1,d/.6)*Math.PI)),r.where==="boat"&&(this.gull.rotation.z=this.boat.rotation.z)}(r.where!=="boat"||l<1)&&(this.gull.rotation.z=0);const m=this.gullTextures[h];this.gullMesh.material.map!==m&&(this.gullMesh.material.map=m,this.gullMesh.customDepthMaterial&&(this.gullMesh.customDepthMaterial.map=m)),this.gullMesh.scale.set(-r.face*o,o*f,1)}hitsTurtles(e,t){if(!this.raft)return!1;const i=new al;i.setFromCamera(new Ne(e/this.width*2-1,-(t/this.height)*2+1),this.camera);const r=new ci().setFromObject(this.raft.group).expandByScalar(.15);return i.ray.intersectsBox(r)}pokeTurtles(){this.pokedAt=this.lastTime??0}turtleScreen(){if(!this.raft)return null;const e=new ci().setFromObject(this.raft.group),t=new B((e.min.x+e.max.x)/2-.4,e.max.y+.15,e.max.z).project(this.camera);return t.x<-1||t.x>1||t.y<-1||t.y>1?null:[(t.x+1)/2*this.width,(1-t.y)/2*this.height]}industryNear(){const e=this.camera.position.x;return this.noisy.reduce((t,i)=>Math.max(t,1-Math.min(1,Math.abs(e-i)/26)),0)}nightAmount(){return this.lastNight??0}gullScreen(){if(!this.gullSettled())return null;const e=this.gull.position.clone().add(new B(0,1,0)).project(this.camera);return[(e.x+1)/2*this.width,(1-e.y)/2*this.height]}gullSettled(){const e=this.gullState;return e.on&&e.where==="boat"&&e.landed>=0}hitsGull(e,t){if(!this.gullSettled())return!1;const i=new al;i.setFromCamera(new Ne(e/this.width*2-1,-(t/this.height)*2+1),this.camera);const r=new ci().setFromObject(this.gull).expandByScalar(.3);return i.ray.intersectsBox(r)}dispose(){var e;this.scene.traverse(t=>{var i,r,s;(i=t.geometry)==null||i.dispose(),t.material&&((r=t.material.map)==null||r.dispose(),t.material.dispose()),(s=t.customDepthMaterial)==null||s.dispose()}),Object.values(this.gullTextures||{}).forEach(t=>t.dispose()),(this.peopleTextures||[]).forEach(t=>t.dispose()),(e=this.intro)==null||e.dispose(),this.renderer.dispose()}}function ag(n,e,t){let i=t;const r=()=>(i=i*16807%2147483647)/2147483647,s=[],a=(c,l,h,f)=>{const m=Math.max(2,Math.round(Math.hypot(h-c,f-l)/36));for(let d=0;d<m;d++){const _=d/m;s.push([c+(h-c)*_+(r()-.5)*1.6,l+(f-l)*_+(r()-.5)*1.6])}},o=3;return a(o,.8,n-o,.6),a(n-.7,o,n-.9,e-o),a(n-o,e-.7,o,e-.9),a(.8,e-o,.6,o),"M"+s.map(([c,l])=>`${c.toFixed(1)} ${l.toFixed(1)}`).join("L")+"Z"}function as({className:n,children:e}){const t=Be.useRef(null),i=Be.useId().replace(/:/g,""),[r,s]=Be.useState([0,0]);Be.useLayoutEffect(()=>{const l=t.current;if(!l)return;const h=()=>s([l.offsetWidth,l.offsetHeight]);h();const f=new ResizeObserver(h);return f.observe(l),()=>f.disconnect()},[]);const[a,o]=r,c=a>0?ag(a,o,7+Math.round(a*13+o*7)):"";return ce.jsxs("section",{ref:t,className:n,children:[a>0&&ce.jsxs("svg",{className:"cr-frame",viewBox:`0 0 ${a} ${o}`,"aria-hidden":"true",children:[ce.jsxs("defs",{children:[ce.jsx("clipPath",{id:`clip-${i}`,children:ce.jsx("path",{d:c})}),ce.jsxs("filter",{id:`grain-${i}`,x:"0",y:"0",width:"100%",height:"100%",children:[ce.jsx("feTurbulence",{type:"fractalNoise",baseFrequency:".85",numOctaves:"2",seed:"4",result:"noise"}),ce.jsx("feColorMatrix",{in:"noise",values:"0 0 0 0 .35  0 0 0 0 .3  0 0 0 0 .22  0 0 0 .5 -.12"})]})]}),ce.jsx("path",{className:"cr-sheet-under",d:c,transform:"translate(5 7)"}),ce.jsx("path",{className:"cr-sheet",d:c}),ce.jsxs("g",{clipPath:`url(#clip-${i})`,children:[ce.jsx("rect",{width:a,height:o,filter:`url(#grain-${i})`,opacity:".55"}),ce.jsx("rect",{className:"cr-sheet-light",width:a,height:o*.45})]}),ce.jsx("rect",{className:"cr-sheet-border",x:"10",y:"10",width:Math.max(0,a-20),height:Math.max(0,o-20)}),ce.jsxs("g",{className:"cr-peg",transform:`translate(${a/2-7} -17)`,children:[ce.jsx("rect",{width:"14",height:"40",rx:"3"}),ce.jsx("rect",{className:"cr-peg-side",x:"9",width:"5",height:"40",rx:"2"}),ce.jsx("rect",{className:"cr-peg-spring",x:"-1",y:"15",width:"16",height:"4",rx:"1"})]})]}),e]})}function ua({children:n}){return ce.jsxs("p",{className:"cr-kicker",children:[ce.jsx("span",{className:"cr-kicker-rule"}),n,ce.jsx("span",{className:"cr-kicker-rule"})]})}function cg(){const[n,e]=Be.useState(Bc),[t,i]=Be.useState(null),[r,s]=Be.useState(!1),[a,o]=Be.useState(0),[c,l]=Be.useState(1/0),[h,f]=Be.useState(()=>matchMedia("(prefers-reduced-motion: reduce)").matches),[m,d]=Be.useState(!1),[_,M]=Be.useState(-1),[u,p]=Be.useState(-1),[R,T]=Be.useState(()=>innerWidth/innerHeight<.9),[y,S]=Be.useState(!1),v=Uc(),[A]=Be.useState(()=>{var oe;return!!((oe=v.state)!=null&&oe.fold)&&!matchMedia("(prefers-reduced-motion: reduce)").matches}),[g,E]=Be.useState(void 0),x=Be.useRef({clock:null,skip:!1,done:!1,leave:null,left:!1}),C=Nc(),D=Be.useRef(C);Be.useEffect(()=>{D.current=C},[C]);const L=Be.useRef(null),k=Be.useRef(null),H=Co[n],F=Be.useMemo(()=>t?Gc(t,n):null,[t,n]),Q=Be.useRef(null),O=Be.useRef(null),ee=Be.useRef(null),re=Be.useRef(null),be=Be.useRef({on:!1,wait:0}),[ze,Je]=Be.useState(!1),st=()=>{const oe=se.current;oe.target>=oe.max-.01&&(oe.target=oe.shown=0),be.current={on:!0,wait:.6},Je(!0)},lt=()=>{be.current.on=!1,Je(!1)},ne=Be.useRef(null),se=Be.useRef({target:0,shown:0,max:1,velocity:0}),_e=Be.useRef({reduce:h});Be.useLayoutEffect(()=>{_e.current={reduce:h}},[h]),Be.useEffect(()=>{var P;let oe=!0;return kc().then(b=>oe&&i(b)).catch(b=>{console.error("Credits:",b),oe&&s(!0)}),Promise.all([document.fonts.load("48px 'IM Fell English'"),document.fonts.load("italic 500 32px 'Atlas Water Italic'")]).catch(()=>{}).then(()=>oe&&d(!0)),Oc().then(b=>oe&&E(b)).catch(()=>oe&&E(null)),(P=window.history.state)!=null&&P.usr&&window.history.replaceState({...window.history.state,usr:null},""),document.documentElement.classList.add("cr-street"),()=>{oe=!1,document.documentElement.classList.remove("cr-street")}},[]),Be.useEffect(()=>{document.title=H.pageTitle},[H]),Be.useEffect(()=>{const oe=matchMedia("(prefers-reduced-motion: reduce)"),P=()=>f(oe.matches);oe.addEventListener("change",P);const b=()=>T(innerWidth/innerHeight<.9);return addEventListener("resize",b),()=>{oe.removeEventListener("change",P),removeEventListener("resize",b)}},[]);function Ie(oe){const P=O.current,b=x.current,G=or(innerWidth,innerHeight);if(!(h||!P||!(g||G)||oe.metaKey||oe.ctrlKey||oe.shiftKey)){if(oe.preventDefault(),b.leave){b.skip=!0;return}b.done=!0,b.skip=!1,b.leave={clock:0},P.startLeaving(G??Ao(g,innerWidth,innerHeight))}}function Re(oe){if(oe!==n){try{localStorage.setItem("atlas-lang",oe)}catch{}e(oe)}}Be.useEffect(()=>{var Se;if(!m||g===void 0||!Q.current||A&&!x.current.done&&!F&&!r)return;const oe=(F==null?void 0:F.sections)??[];let P;try{const ie=or(innerWidth,innerHeight),K=A&&(ie||g)&&!x.current.done?ie??Ao(g,innerWidth,innerHeight):null;P=new sg(Q.current,{sections:oe,phone:R,gullLines:F==null?void 0:F.gullLines,width:innerWidth,height:innerHeight,chart:g==null?void 0:g.center,sheet:K})}catch(ie){console.error("Credits: WebGL",ie),queueMicrotask(()=>S(!0));return}O.current=P,l(Math.ceil(((Se=P.gullState)==null?void 0:Se.boardAt)??1/0));const b=se.current;b.max=P.stops.length-1,b.target=Math.min(b.target,b.max),b.shown=Math.min(b.shown,b.max);let G=0,te=0,ae=0,Y=-1,Te=0;const de=()=>P.resize(innerWidth,innerHeight);de(),addEventListener("resize",de);const we=ie=>{var j;const K=te?Math.min((ie-te)/1e3,.25):0;te=ie;const{reduce:fe}=_e.current;Math.abs(b.velocity)>5e-4&&(b.target=Math.max(0,Math.min(b.max,b.target+b.velocity*K)),b.velocity*=Math.exp(-K*3.2));const me=be.current;if(me.on&&!(P.intro&&!x.current.done))if(me.wait>0)me.wait-=K;else{const he=b.target;b.target=Math.min(b.max,b.target+K*.2),Math.floor(b.target+1e-6)>Math.floor(he+1e-6)&&(b.target=Math.round(b.target),me.wait=2.6),b.target>=b.max&&(me.on=!1,Je(!1))}b.shown=fe?b.target:b.shown+(b.target-b.shown)*(1-Math.exp(-K*4.5)),fe||(ae+=K);const le=x.current;let Me=null;const I=Math.min(K,1/30);if(Te+=1,le.leave){le.leave.clock=le.skip?vr:(le.leave.clock??0)+I*1.2;let he=Math.max(0,vr-le.leave.clock);Me=he,he<=0&&!le.left&&(le.left=!0,D.current("/map",{state:{unfold:!0}}))}else P.intro&&!le.done&&(le.clock==null&&(F||r)&&Te>3&&(le.clock=0),le.clock!=null&&(le.clock=le.skip?vr:le.clock+I),Me=le.clock??0,b.target=b.shown=b.velocity=0,Me>=vr&&(le.done=!0,Me=null));(j=L.current)==null||j.classList.toggle("is-folding",!!P.intro&&!le.done||!!le.leave),P.update(b.shown,ae,{calm:fe,introTime:Me??1/0}),k.current&&(k.current.hidden=!0);const N=Math.max(0,Math.min(1,b.shown/b.max));ne.current&&(ne.current.style.transform=`scaleX(${N})`);const W=Math.round(b.shown);W!==Y&&(Y=W,o(W));const Z=P.turtleScreen();re.current&&(re.current.style.visibility=Z?"visible":"hidden",Z&&(re.current.style.transform=`translate(${Z[0]}px, ${Z[1]}px)`),Z&&re.current.classList.toggle("is-left",Z[0]>window.innerWidth-320));const q=P.gullScreen();ee.current&&(ee.current.style.visibility=q?"visible":"hidden",q&&(ee.current.style.transform=`translate(${q[0]}px, ${q[1]}px)`),q&&ee.current.classList.toggle("is-left",q[0]>window.innerWidth-320)),G=requestAnimationFrame(we)};return G=requestAnimationFrame(we),()=>{cancelAnimationFrame(G),removeEventListener("resize",de),P.dispose(),O.current=null}},[F,r,m,R,g,A]);const Ye=Be.useRef(0),ut=Be.useRef(null),He=Be.useCallback(()=>{F!=null&&F.gullLines.length&&M(Ye.current++%F.gullLines.length)},[F]);Be.useEffect(()=>{ut.current=He},[He]);const ft=Be.useRef(0),U=Be.useRef(null),Ve=Be.useCallback(()=>{var oe;(oe=O.current)==null||oe.pokeTurtles(),p(ft.current++%Co[n].turtleLines.length)},[n]);Be.useEffect(()=>{U.current=Ve},[Ve]),Be.useEffect(()=>{const oe=se.current,P=()=>{var fe;const K=x.current;return K.leave?(K.skip=!0,!0):!((fe=O.current)!=null&&fe.intro)||K.done?!1:(K.skip=!0,!0)},b=K=>{oe.target=Math.max(0,Math.min(oe.max,oe.target+K))},G=()=>{be.current.on&&(be.current.on=!1,Je(!1))},te=K=>{if(K.preventDefault(),P())return;G();const fe=K.deltaMode===1?32:K.deltaMode===2?innerHeight:1,me=(Math.abs(K.deltaX)>Math.abs(K.deltaY)?K.deltaX:K.deltaY)*fe;oe.velocity=0,b(me/(innerHeight*1.1))},ae=K=>{var me,le;if((le=(me=K.target).closest)!=null&&le.call(me,"button, a, input"))return;if(P()){K.preventDefault();return}const fe={ArrowRight:.35,ArrowDown:.35,ArrowLeft:-.35,ArrowUp:-.35,PageDown:1,PageUp:-1," ":K.shiftKey?-1:1}[K.key];K.key==="Home"?(oe.target=0,K.preventDefault()):K.key==="End"?(oe.target=oe.max,K.preventDefault()):fe&&(K.preventDefault(),oe.velocity=0,G(),b(fe))};let Y=null;const Te=K=>{if(K.touches.length!==1||K.target.closest("button, a")||P())return;const fe=K.touches[0];Y={x:fe.clientX,y:fe.clientY,time:performance.now(),lastX:fe.clientX,lastY:fe.clientY,moved:0},G(),oe.velocity=0},de=K=>{if(!Y)return;K.preventDefault();const fe=K.touches[0],me=fe.clientX-Y.lastX,le=fe.clientY-Y.lastY,Me=Math.abs(me)>Math.abs(le)?me/innerWidth:-le/innerHeight;b(Me*1.3);const I=performance.now(),N=Math.max(1,I-Y.time)/1e3;Y.speed=Me*1.3/N,Y.time=I,Y.lastX=fe.clientX,Y.lastY=fe.clientY,Y.moved+=Math.abs(me)+Math.abs(le)},we=K=>{var fe,me,le,Me;if(Y){if(Y.moved<8){const I=K.changedTouches[0];(fe=O.current)!=null&&fe.hitsGull(I.clientX,I.clientY)?(me=ut.current)==null||me.call(ut):(le=O.current)!=null&&le.hitsTurtles(I.clientX,I.clientY)&&((Me=U.current)==null||Me.call(U))}else Math.abs(Y.speed||0)>.2&&(oe.velocity=Math.max(-2.5,Math.min(2.5,Y.speed*.6)));Y=null}},Se=K=>{var fe,me,le,Me;K.target.closest("button, a")||P()||((fe=O.current)!=null&&fe.hitsGull(K.clientX,K.clientY)?(me=ut.current)==null||me.call(ut):(le=O.current)!=null&&le.hitsTurtles(K.clientX,K.clientY)&&((Me=U.current)==null||Me.call(U)))},ie=K=>{var me;const fe=O.current;(me=Q.current)==null||me.classList.toggle("is-pointing",!!(fe!=null&&fe.hitsGull(K.clientX,K.clientY)||fe!=null&&fe.hitsTurtles(K.clientX,K.clientY)))};return addEventListener("wheel",te,{passive:!1}),addEventListener("keydown",ae),addEventListener("touchstart",Te,{passive:!0}),addEventListener("touchmove",de,{passive:!1}),addEventListener("touchend",we),addEventListener("click",Se),addEventListener("mousemove",ie),()=>{removeEventListener("wheel",te),removeEventListener("keydown",ae),removeEventListener("touchstart",Te),removeEventListener("touchmove",de),removeEventListener("touchend",we),removeEventListener("click",Se),removeEventListener("mousemove",ie)}},[]),Be.useEffect(()=>{if(_<0)return;const oe=setTimeout(()=>M(-1),6500);return()=>clearTimeout(oe)},[_]);const We=F&&F.sections.length>0&&a>=c;Be.useEffect(()=>{if(u<0)return;const oe=setTimeout(()=>p(-1),6500);return()=>clearTimeout(oe)},[u]);const tt=((F==null?void 0:F.sections.length)??0)+2;let ve=null;if(r||y)ve=ce.jsxs(as,{className:"cr-cartouche cr-cartouche--opening",children:[ce.jsx("h1",{className:"cr-title",children:n==="EN"?`Hochelaga
Archipelago`:`Archipel
d’Hochelaga`}),ce.jsxs("div",{className:"cr-failed",role:"alert",children:[ce.jsx("p",{className:"cr-failed-title",children:y?H.noWebgl:H.failTitle}),!y&&ce.jsx("p",{children:H.failBody}),ce.jsx("button",{type:"button",className:"cr-label",onClick:()=>v.reload(),children:H.retry})]})]});else if(F&&a<=0)ve=ce.jsxs(as,{className:"cr-cartouche cr-cartouche--opening",children:[ce.jsx(ua,{children:F.page.eyebrow}),ce.jsx("h1",{className:"cr-title",children:F.page.title}),ce.jsx("span",{className:"cr-rule"}),ce.jsx("p",{className:"cr-intro",children:F.page.intro}),ce.jsxs("button",{type:"button",className:"cr-play",onClick:st,children:[ce.jsx("span",{className:"cr-play-icon","aria-hidden":"true",children:ce.jsx("svg",{viewBox:"0 0 20 20",children:ce.jsx("path",{d:"M7 4.5 L15.5 10 L7 15.5 Z"})})}),H.play]}),ce.jsx("p",{className:"cr-hint",children:R?H.orSwipe:H.orScroll})]},`open-${n}`);else if(F&&a>=tt-1)ve=ce.jsxs(as,{className:"cr-cartouche cr-cartouche--ending",children:[ce.jsx(ua,{children:F.page.endingLabel}),ce.jsxs("h2",{className:"cr-heading",children:[F.page.endingTitle,ce.jsx("br",{}),ce.jsx("em",{children:F.page.endingEm})]}),ce.jsx("span",{className:"cr-rule"}),ce.jsx("p",{className:"cr-intro",children:F.page.thanks}),ce.jsx("button",{type:"button",className:"cr-return",onClick:()=>{se.current.velocity=0,se.current.target=0},children:F.page.back}),ce.jsxs("footer",{className:"cr-footer",children:[ce.jsx("span",{children:F.page.footerLeft}),ce.jsx("span",{children:F.page.footerRight})]})]},`end-${n}`);else if(F){const oe=F.sections[a-1];oe&&(ve=ce.jsxs(as,{className:"cr-cartouche cr-cartouche--section",children:[ce.jsxs(ua,{children:[ce.jsx("span",{className:"cr-numeral",children:oe.number}),oe.label]}),ce.jsx("h2",{className:"cr-heading",children:oe.title}),oe.note&&ce.jsxs(ce.Fragment,{children:[ce.jsx("span",{className:"cr-rule"}),ce.jsx("p",{className:"cr-note",children:oe.note})]})]},`s-${a}-${n}`))}const dt=_>=0&&We?F==null?void 0:F.gullLines[_]:"",Ce=u>=0?H.turtleLines[u%H.turtleLines.length]:"";return ce.jsxs("main",{ref:L,className:A?"cr-page is-folding":"cr-page",id:"top",children:[ce.jsx("canvas",{ref:Q,className:"cr-stage","aria-hidden":"true"}),A&&ce.jsx("div",{ref:k,className:"cr-fold-cover","aria-hidden":"true",children:or(innerWidth,innerHeight)?ce.jsx("img",{src:or(innerWidth,innerHeight).url,alt:"",style:or(innerWidth,innerHeight).box}):ce.jsxs(ce.Fragment,{children:[ce.jsx("img",{src:wo.wide,alt:"",style:Ro(innerWidth,innerHeight).wide}),ce.jsx("img",{src:wo.center,alt:"",style:Ro(innerWidth,innerHeight).center})]})}),ce.jsx("div",{ref:ee,className:"cr-say-anchor","aria-live":"polite",children:dt&&ce.jsx("p",{className:"cr-say",children:dt},_)}),ce.jsx("div",{ref:re,className:"cr-say-anchor","aria-live":"polite",children:Ce&&ce.jsx("p",{className:"cr-say",children:Ce},`t-${u}`)}),ce.jsxs("header",{className:"cr-topbar",children:[ce.jsx(Fc,{className:"cr-label cr-back",to:"/map",onClick:Ie,children:H.backToMap}),ce.jsxs("div",{className:"cr-label cr-lang",role:"group","aria-label":"Langue / Language",children:[ce.jsxs("button",{type:"button",lang:"fr","aria-pressed":n==="FR",onClick:()=>Re("FR"),children:[ce.jsx("span",{className:"cr-long",children:"Français"}),ce.jsx("span",{className:"cr-short",children:"FR"})]}),ce.jsx("span",{"aria-hidden":"true",children:"·"}),ce.jsxs("button",{type:"button",lang:"en","aria-pressed":n==="EN",onClick:()=>Re("EN"),children:[ce.jsx("span",{className:"cr-long",children:"English"}),ce.jsx("span",{className:"cr-short",children:"EN"})]})]})]}),ce.jsx("div",{className:"cr-cartouche-slot","aria-live":"polite",children:ve}),ze&&ce.jsxs("button",{type:"button",className:"cr-label cr-voyage-stop",onClick:lt,children:[ce.jsx("span",{"aria-hidden":"true",children:"❚❚"})," ",H.pause]}),F&&ce.jsx("button",{type:"button",className:"cr-sr-only",onClick:()=>U.current(),children:H.turtles}),We&&(F==null?void 0:F.gullLines.length)>0&&ce.jsx("button",{type:"button",className:"cr-sr-only",onClick:()=>ut.current(),children:H.gull}),ce.jsx("div",{className:"cr-scale","aria-hidden":"true",children:ce.jsx("div",{className:"cr-scale-bar",children:ce.jsx("span",{ref:ne,className:"cr-scale-fill"})})}),F&&ce.jsx("section",{className:"cr-sr-only","aria-label":H.listTitle,children:F.sections.map((oe,P)=>ce.jsxs("div",{children:[ce.jsxs("h2",{children:[oe.number,". ",oe.label,": ",oe.title]}),ce.jsx("ul",{children:oe.people.map((b,G)=>ce.jsxs("li",{children:[b.role?`${b.role}: `:"",b.name]},G))}),oe.note&&ce.jsx("p",{children:oe.note})]},P))})]})}export{cg as default};

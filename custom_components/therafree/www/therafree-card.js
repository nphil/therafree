var F="0.1.1";var di=/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;function ie(i,e){return`${i}-lu-${e}`}function Xe(i){if(typeof i!="string"||!di.test(i))throw new Error(`lucent-ha: prefix "${String(i)}" must be lowercase letters, digits and dashes, starting with a letter (for example "kestrel").`);if(i==="ha"||i.startsWith("ha-"))throw new Error(`lucent-ha: prefix "${i}" would put tags in Home Assistant's own ha-* namespace. Use your app's name.`);if(i==="lu")throw new Error(`lucent-ha: prefix "lu" is confusing next to the bare lu-* tags that iLedClock owns. Use your app's name.`)}function Ze(i,e){let t=`-lu-${e}`;return i.endsWith(t)?i.slice(0,-t.length):""}function ui(i){let e=[],t=new Set,r=s=>{if(!t.has(s)){t.add(s);for(let n of s.luDeps)r(n);e.push(s)}};for(let s of i)r(s);return e}function Se(i,e){Xe(i);let t={};for(let r of ui(e)){let s=r.luName;if(!s)throw new Error("lucent-ha: an element class has no luName.");let n=ie(i,s);t[s]=n;let o=customElements.get(n);if(o){let a=o.luVersion;a!==void 0&&a!==F&&console.warn(`lucent-ha: <${n}> is already defined by lucent-ha ${a}; this bundle has ${F}. Two versions of one prefix share elements: give each app its own prefix.`);continue}let l=class extends r{};l.luRegisteredPrefix=i,customElements.define(n,l)}return{prefix:i,version:F,tags:t,tag(r){let s=t[r];if(!s)throw new Error(`lucent-ha: no "${r}" element was registered for prefix "${i}".`);return s}}}var re=globalThis,se=re.ShadowRoot&&(re.ShadyCSS===void 0||re.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Ee=Symbol(),Qe=new WeakMap,W=class{constructor(e,t,r){if(this._$cssResult$=!0,r!==Ee)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(se&&e===void 0){let r=t!==void 0&&t.length===1;r&&(e=Qe.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),r&&Qe.set(t,e))}return e}toString(){return this.cssText}},Je=i=>new W(typeof i=="string"?i:i+"",void 0,Ee),m=(i,...e)=>{let t=i.length===1?i[0]:e.reduce((r,s,n)=>r+(o=>{if(o._$cssResult$===!0)return o.cssText;if(typeof o=="number")return o;throw Error("Value passed to 'css' function must be a 'css' function result: "+o+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+i[n+1],i[0]);return new W(t,i,Ee)},et=(i,e)=>{if(se)i.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of e){let r=document.createElement("style"),s=re.litNonce;s!==void 0&&r.setAttribute("nonce",s),r.textContent=t.cssText,i.appendChild(r)}},Te=se?i=>i:i=>i instanceof CSSStyleSheet?(e=>{let t="";for(let r of e.cssRules)t+=r.cssText;return Je(t)})(i):i;var{is:hi,defineProperty:pi,getOwnPropertyDescriptor:fi,getOwnPropertyNames:mi,getOwnPropertySymbols:gi,getPrototypeOf:vi}=Object,ne=globalThis,tt=ne.trustedTypes,yi=tt?tt.emptyScript:"",bi=ne.reactiveElementPolyfillSupport,j=(i,e)=>i,Ce={toAttribute(i,e){switch(e){case Boolean:i=i?yi:null;break;case Object:case Array:i=i==null?i:JSON.stringify(i)}return i},fromAttribute(i,e){let t=i;switch(e){case Boolean:t=i!==null;break;case Number:t=i===null?null:Number(i);break;case Object:case Array:try{t=JSON.parse(i)}catch{t=null}}return t}},rt=(i,e)=>!hi(i,e),it={attribute:!0,type:String,converter:Ce,reflect:!1,useDefault:!1,hasChanged:rt};Symbol.metadata??=Symbol("metadata"),ne.litPropertyMetadata??=new WeakMap;var w=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=it){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let r=Symbol(),s=this.getPropertyDescriptor(e,r,t);s!==void 0&&pi(this.prototype,e,s)}}static getPropertyDescriptor(e,t,r){let{get:s,set:n}=fi(this.prototype,e)??{get(){return this[t]},set(o){this[t]=o}};return{get:s,set(o){let l=s?.call(this);n?.call(this,o),this.requestUpdate(e,l,r)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??it}static _$Ei(){if(this.hasOwnProperty(j("elementProperties")))return;let e=vi(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(j("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(j("properties"))){let t=this.properties,r=[...mi(t),...gi(t)];for(let s of r)this.createProperty(s,t[s])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[r,s]of t)this.elementProperties.set(r,s)}this._$Eh=new Map;for(let[t,r]of this.elementProperties){let s=this._$Eu(t,r);s!==void 0&&this._$Eh.set(s,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let r=new Set(e.flat(1/0).reverse());for(let s of r)t.unshift(Te(s))}else e!==void 0&&t.push(Te(e));return t}static _$Eu(e,t){let r=t.attribute;return r===!1?void 0:typeof r=="string"?r:typeof e=="string"?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let r of t.keys())this.hasOwnProperty(r)&&(e.set(r,this[r]),delete this[r]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return et(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,r){this._$AK(e,r)}_$ET(e,t){let r=this.constructor.elementProperties.get(e),s=this.constructor._$Eu(e,r);if(s!==void 0&&r.reflect===!0){let n=(r.converter?.toAttribute!==void 0?r.converter:Ce).toAttribute(t,r.type);this._$Em=e,n==null?this.removeAttribute(s):this.setAttribute(s,n),this._$Em=null}}_$AK(e,t){let r=this.constructor,s=r._$Eh.get(e);if(s!==void 0&&this._$Em!==s){let n=r.getPropertyOptions(s),o=typeof n.converter=="function"?{fromAttribute:n.converter}:n.converter?.fromAttribute!==void 0?n.converter:Ce;this._$Em=s;let l=o.fromAttribute(t,n.type);this[s]=l??this._$Ej?.get(s)??l,this._$Em=null}}requestUpdate(e,t,r,s=!1,n){if(e!==void 0){let o=this.constructor;if(s===!1&&(n=this[e]),r??=o.getPropertyOptions(e),!((r.hasChanged??rt)(n,t)||r.useDefault&&r.reflect&&n===this._$Ej?.get(e)&&!this.hasAttribute(o._$Eu(e,r))))return;this.C(e,t,r)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(e,t,{useDefault:r,reflect:s,wrapped:n},o){r&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,o??t??this[e]),n!==!0||o!==void 0)||(this._$AL.has(e)||(this.hasUpdated||r||(t=void 0),this._$AL.set(e,t)),s===!0&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,n]of this._$Ep)this[s]=n;this._$Ep=void 0}let r=this.constructor.elementProperties;if(r.size>0)for(let[s,n]of r){let{wrapped:o}=n,l=this[s];o!==!0||this._$AL.has(s)||l===void 0||this.C(s,void 0,n,l)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(r=>r.hostUpdate?.()),this.update(t)):this._$EM()}catch(r){throw e=!1,this._$EM(),r}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(e){}firstUpdated(e){}};w.elementStyles=[],w.shadowRootOptions={mode:"open"},w[j("elementProperties")]=new Map,w[j("finalized")]=new Map,bi?.({ReactiveElement:w}),(ne.reactiveElementVersions??=[]).push("2.1.2");var Le=globalThis,st=i=>i,oe=Le.trustedTypes,nt=oe?oe.createPolicy("lit-html",{createHTML:i=>i}):void 0,Pe="$lit$",$=`lit$${Math.random().toFixed(9).slice(2)}$`,De="?"+$,xi=`<${De}>`,D=document,X=()=>D.createComment(""),Z=i=>i===null||typeof i!="object"&&typeof i!="function",He=Array.isArray,ut=i=>He(i)||typeof i?.[Symbol.iterator]=="function",Me=`[ 	
\f\r]`,K=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,ot=/-->/g,at=/>/g,L=RegExp(`>|${Me}(?:([^\\s"'>=/]+)(${Me}*=${Me}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),lt=/'/g,ct=/"/g,ht=/^(?:script|style|textarea|title)$/i,Re=i=>(e,...t)=>({_$litType$:i,strings:e,values:t}),u=Re(1),k=Re(2),pt=Re(3),H=Symbol.for("lit-noChange"),d=Symbol.for("lit-nothing"),dt=new WeakMap,P=D.createTreeWalker(D,129);function ft(i,e){if(!He(i)||!i.hasOwnProperty("raw"))throw Error("invalid template strings array");return nt!==void 0?nt.createHTML(e):e}var mt=(i,e)=>{let t=i.length-1,r=[],s,n=e===2?"<svg>":e===3?"<math>":"",o=K;for(let l=0;l<t;l++){let a=i[l],c,p,h=-1,b=0;for(;b<a.length&&(o.lastIndex=b,p=o.exec(a),p!==null);)b=o.lastIndex,o===K?p[1]==="!--"?o=ot:p[1]!==void 0?o=at:p[2]!==void 0?(ht.test(p[2])&&(s=RegExp("</"+p[2],"g")),o=L):p[3]!==void 0&&(o=L):o===L?p[0]===">"?(o=s??K,h=-1):p[1]===void 0?h=-2:(h=o.lastIndex-p[2].length,c=p[1],o=p[3]===void 0?L:p[3]==='"'?ct:lt):o===ct||o===lt?o=L:o===ot||o===at?o=K:(o=L,s=void 0);let g=o===L&&i[l+1].startsWith("/>")?" ":"";n+=o===K?a+xi:h>=0?(r.push(c),a.slice(0,h)+Pe+a.slice(h)+$+g):a+$+(h===-2?l:g)}return[ft(i,n+(i[t]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),r]},Q=class i{constructor({strings:e,_$litType$:t},r){let s;this.parts=[];let n=0,o=0,l=e.length-1,a=this.parts,[c,p]=mt(e,t);if(this.el=i.createElement(c,r),P.currentNode=this.el.content,t===2||t===3){let h=this.el.content.firstChild;h.replaceWith(...h.childNodes)}for(;(s=P.nextNode())!==null&&a.length<l;){if(s.nodeType===1){if(s.hasAttributes())for(let h of s.getAttributeNames())if(h.endsWith(Pe)){let b=p[o++],g=s.getAttribute(h).split($),T=/([.?@])?(.*)/.exec(b);a.push({type:1,index:n,name:T[2],strings:g,ctor:T[1]==="."?le:T[1]==="?"?ce:T[1]==="@"?de:I}),s.removeAttribute(h)}else h.startsWith($)&&(a.push({type:6,index:n}),s.removeAttribute(h));if(ht.test(s.tagName)){let h=s.textContent.split($),b=h.length-1;if(b>0){s.textContent=oe?oe.emptyScript:"";for(let g=0;g<b;g++)s.append(h[g],X()),P.nextNode(),a.push({type:2,index:++n});s.append(h[b],X())}}}else if(s.nodeType===8)if(s.data===De)a.push({type:2,index:n});else{let h=-1;for(;(h=s.data.indexOf($,h+1))!==-1;)a.push({type:7,index:n}),h+=$.length-1}n++}}static createElement(e,t){let r=D.createElement("template");return r.innerHTML=e,r}};function R(i,e,t=i,r){if(e===H)return e;let s=r!==void 0?t._$Co?.[r]:t._$Cl,n=Z(e)?void 0:e._$litDirective$;return s?.constructor!==n&&(s?._$AO?.(!1),n===void 0?s=void 0:(s=new n(i),s._$AT(i,t,r)),r!==void 0?(t._$Co??=[])[r]=s:t._$Cl=s),s!==void 0&&(e=R(i,s._$AS(i,e.values),s,r)),e}var ae=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:r}=this._$AD,s=(e?.creationScope??D).importNode(t,!0);P.currentNode=s;let n=P.nextNode(),o=0,l=0,a=r[0];for(;a!==void 0;){if(o===a.index){let c;a.type===2?c=new V(n,n.nextSibling,this,e):a.type===1?c=new a.ctor(n,a.name,a.strings,this,e):a.type===6&&(c=new ue(n,this,e)),this._$AV.push(c),a=r[++l]}o!==a?.index&&(n=P.nextNode(),o++)}return P.currentNode=D,s}p(e){let t=0;for(let r of this._$AV)r!==void 0&&(r.strings!==void 0?(r._$AI(e,r,t),t+=r.strings.length-2):r._$AI(e[t])),t++}},V=class i{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,r,s){this.type=2,this._$AH=d,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=r,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=R(this,e,t),Z(e)?e===d||e==null||e===""?(this._$AH!==d&&this._$AR(),this._$AH=d):e!==this._$AH&&e!==H&&this._(e):e._$litType$!==void 0?this.$(e):e.nodeType!==void 0?this.T(e):ut(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==d&&Z(this._$AH)?this._$AA.nextSibling.data=e:this.T(D.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:r}=e,s=typeof r=="number"?this._$AC(e):(r.el===void 0&&(r.el=Q.createElement(ft(r.h,r.h[0]),this.options)),r);if(this._$AH?._$AD===s)this._$AH.p(t);else{let n=new ae(s,this),o=n.u(this.options);n.p(t),this.T(o),this._$AH=n}}_$AC(e){let t=dt.get(e.strings);return t===void 0&&dt.set(e.strings,t=new Q(e)),t}k(e){He(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,r,s=0;for(let n of e)s===t.length?t.push(r=new i(this.O(X()),this.O(X()),this,this.options)):r=t[s],r._$AI(n),s++;s<t.length&&(this._$AR(r&&r._$AB.nextSibling,s),t.length=s)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let r=st(e).nextSibling;st(e).remove(),e=r}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},I=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,r,s,n){this.type=1,this._$AH=d,this._$AN=void 0,this.element=e,this.name=t,this._$AM=s,this.options=n,r.length>2||r[0]!==""||r[1]!==""?(this._$AH=Array(r.length-1).fill(new String),this.strings=r):this._$AH=d}_$AI(e,t=this,r,s){let n=this.strings,o=!1;if(n===void 0)e=R(this,e,t,0),o=!Z(e)||e!==this._$AH&&e!==H,o&&(this._$AH=e);else{let l=e,a,c;for(e=n[0],a=0;a<n.length-1;a++)c=R(this,l[r+a],t,a),c===H&&(c=this._$AH[a]),o||=!Z(c)||c!==this._$AH[a],c===d?e=d:e!==d&&(e+=(c??"")+n[a+1]),this._$AH[a]=c}o&&!s&&this.j(e)}j(e){e===d?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}},le=class extends I{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===d?void 0:e}},ce=class extends I{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==d)}},de=class extends I{constructor(e,t,r,s,n){super(e,t,r,s,n),this.type=5}_$AI(e,t=this){if((e=R(this,e,t,0)??d)===H)return;let r=this._$AH,s=e===d&&r!==d||e.capture!==r.capture||e.once!==r.once||e.passive!==r.passive,n=e!==d&&(r===d||s);s&&this.element.removeEventListener(this.name,this,r),n&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},ue=class{constructor(e,t,r){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=r}get _$AU(){return this._$AM._$AU}_$AI(e){R(this,e)}},gt={M:Pe,P:$,A:De,C:1,L:mt,R:ae,D:ut,V:R,I:V,H:I,N:ce,U:de,B:le,F:ue},_i=Le.litHtmlPolyfillSupport;_i?.(Q,V),(Le.litHtmlVersions??=[]).push("3.3.3");var vt=(i,e,t)=>{let r=t?.renderBefore??e,s=r._$litPart$;if(s===void 0){let n=t?.renderBefore??null;r._$litPart$=s=new V(e.insertBefore(X(),n),n,void 0,t??{})}return s._$AI(i),s};var Ie=globalThis,x=class extends w{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=vt(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return H}};x._$litElement$=!0,x.finalized=!0,Ie.litElementHydrateSupport?.({LitElement:x});var wi=Ie.litElementPolyfillSupport;wi?.({LitElement:x});(Ie.litElementVersions??=[]).push("4.2.2");var $i=m`
  button:focus-visible, a:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible, summary:focus-visible, [tabindex]:focus-visible, [role="radio"]:focus-visible, [role="tab"]:focus-visible, [role="option"]:focus-visible { outline: none; box-shadow: var(--lu-focus-ring) !important; }
  @media (forced-colors: active) {
    button:focus-visible, a:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible, summary:focus-visible, [tabindex]:focus-visible, [role="radio"]:focus-visible, [role="tab"]:focus-visible, [role="option"]:focus-visible { outline: 2px solid CanvasText; }
  }
`,C=m`
  *, *::before, *::after { box-sizing: border-box; }
  button, input, select, textarea { font: inherit; }
  button { color: inherit; }
  a { color: var(--lu-accent); }
  ${$i}
  button, a, input, select, textarea, summary, [tabindex] { scroll-margin-top: calc(var(--lu-top-chrome, 0px) + var(--lu-focus-scroll-clearance, 12px)); scroll-margin-bottom: calc(var(--lu-bottom-bar, 0px) + var(--lu-focus-scroll-clearance, 12px)); }
  .muted { color: var(--lu-ink-2); }
  .caption { color: var(--lu-ink-3); font-size: var(--lu-type-caption); }
  .icon { display: inline-block; flex: none; width: var(--lu-icon, 24px); height: var(--lu-icon, 24px); --mdc-icon-size: var(--lu-icon, 24px); fill: currentColor; }
  .sr-only { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
`,he=m`
  .pill { display: inline-flex; align-items: center; justify-content: center; gap: var(--lu-space-2); min-height: var(--lu-target); padding: 0 var(--lu-space-5); border: 1px solid transparent; border-radius: var(--lu-radius-pill); cursor: pointer; font-size: var(--lu-type-label); font-weight: 600; text-decoration: none; transition: background-color var(--lu-motion-label) var(--lu-ease); }
  .pill:is(:active, [data-pressed]):not(:disabled), .icon-button:is(:active, [data-pressed]), .text-button:is(:active, [data-pressed]) { background-image: linear-gradient(var(--lu-material-press-wash), var(--lu-material-press-wash)); transition: none; }
  .pill.primary { color: var(--lu-accent-ink); background: var(--lu-accent); }
  .pill.secondary { color: var(--lu-ink); background: var(--lu-glass-raised); border-color: var(--lu-edge-raised); box-shadow: var(--lu-highlight-rest); }
  .pill.danger { color: var(--lu-danger); background: var(--lu-glass-raised); border-color: color-mix(in srgb, var(--lu-danger) 36%, var(--lu-edge)); }
  .pill:disabled, .pill[aria-disabled="true"] { color: var(--lu-ink-3); background: var(--lu-tile); border-color: var(--lu-edge); cursor: not-allowed; }
  .icon-button { display: inline-grid; flex: none; width: var(--lu-target); height: var(--lu-target); place-items: center; padding: 0; border: 0; border-radius: 50%; color: var(--lu-ink-2); background: transparent; cursor: pointer; }
  .text-button { display: inline-flex; align-items: center; min-height: var(--lu-target); padding: 0 var(--lu-space-3); border: 0; border-radius: var(--lu-radius-pill); color: var(--lu-accent); background: transparent; font: 600 var(--lu-type-label) var(--lu-font); text-decoration: none; cursor: pointer; }
  @media (hover: hover) and (pointer: fine) { .icon-button:hover { color: var(--lu-ink); background: var(--lu-glass-raised); } .pill.secondary:hover:not(:disabled) { background: color-mix(in srgb, var(--lu-glass-raised) 100%, var(--lu-material-hover-wash)); } }
  @media (prefers-reduced-motion: reduce) { .pill { transition: none; } }
`,_r=m`
  .sheet { background: var(--lu-card); border: 1px solid var(--lu-edge); border-radius: var(--lu-radius-card); box-shadow: var(--lu-highlight-rest), var(--lu-shadow-rest); }
  .tile { background: var(--lu-tile); border: 1px solid var(--lu-edge); border-radius: var(--lu-radius-tile); }
  .raised { background: var(--lu-glass-raised); border-color: var(--lu-edge-raised); box-shadow: var(--lu-highlight-raised), var(--lu-shadow-raised); }
  .status-dot { width: 8px; height: 8px; flex: none; border-radius: 50%; background: var(--lu-ink-3); }
  .status-dot.ok { background: var(--lu-positive); }
  .status-dot.warn { background: var(--lu-warning); }
  .status-dot.danger { background: var(--lu-danger); }
`;var bt=Symbol.for(""),ki=i=>{if(i?.r===bt)return i?._$litStatic$},xt=i=>({_$litStatic$:i,r:bt});var yt=new Map,Oe=i=>(e,...t)=>{let r=t.length,s,n,o=[],l=[],a,c=0,p=!1;for(;c<r;){for(a=e[c];c<r&&(n=t[c],(s=ki(n))!==void 0);)a+=s+e[++c],p=!0;c!==r&&l.push(n),o.push(a),c++}if(c===r&&o.push(e[r]),p){let h=o.join("$$lit$$");(e=yt.get(h))===void 0&&(o.raw=o,yt.set(h,e=o)),t=l}return i(e,...t)},f=Oe(u),kr=Oe(k),Ar=Oe(pt);function _t(i,e,t,r={}){return i.dispatchEvent(new CustomEvent(e,{bubbles:!0,composed:!0,...r,detail:t}))}var v=class extends x{get luPrefix(){let e=this.constructor;return e.luRegisteredPrefix||Ze(this.localName,e.luName)}luTag(e){return xt(ie(this.luPrefix,e))}emit(e,t,r){return _t(this,e,t,r)}};v.luName="";v.luDeps=[];v.luRegisteredPrefix="";v.luVersion=F;function Ai(i){return/^[Mm][\s\d.,-]/.test(i)}function y(i,e="icon"){return i?Ai(i)?u`<svg class=${e} viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d=${i}></path></svg>`:u`<ha-icon class=${e} .icon=${i} aria-hidden="true"></ha-icon>`:d}var wt={now:()=>Date.now(),setTimeout:(i,e)=>globalThis.setTimeout(i,e),clearTimeout:i=>globalThis.clearTimeout(i)};var Si=m`
  :host { display: grid; width: 100%; min-width: 0; max-width: var(--lu-content-max); margin-inline: auto; gap: var(--lu-gutter); --lu-grid-min: var(--lu-tile-min); --lu-grid-floor: 1; grid-template-columns: repeat(auto-fill, minmax(min(var(--lu-grid-min), calc((100% - (var(--lu-grid-floor) - 1) * var(--lu-gutter)) / var(--lu-grid-floor))), 1fr)); }
  :host([kind="camera"]) { --lu-grid-min: var(--lu-tile-min-camera); }
  :host([kind="species"]) { --lu-grid-min: var(--lu-tile-min-species); --lu-grid-floor: 2; }
  :host([kind="visit"]) { --lu-grid-min: var(--lu-tile-min-visit); }
  ::slotted(*) { width: 100%; min-width: 0; max-width: var(--lu-tile-max); justify-self: center; }
`,O=class extends v{constructor(){super(),this.kind="custom",this.min=0,this.lazy=!1}willUpdate(e){e.has("min")&&(this.min>0?this.style.setProperty("--lu-grid-min",`${this.min}px`):this.style.removeProperty("--lu-grid-min"))}render(){return u`<slot></slot>`}};O.luName="grid";O.properties={kind:{type:String,reflect:!0},min:{type:Number},lazy:{type:Boolean,reflect:!0}};O.styles=[C,Si,m`
    :host([lazy]) { content-visibility: auto; contain-intrinsic-size: auto 600px; }
  `];var _={compact:680,wide:900,short:500,phone:600,smartMinHeight:440,hysteresis:20};var $t={press:90,label:120,focus:150,card:180,layer:220,exit:180,scroll:300,reduce:120,reorder:600,hold:1500};var kt=i=>(...e)=>({_$litDirective$:i,values:e}),pe=class{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,t,r){this._$Ct=e,this._$AM=t,this._$Ci=r}_$AS(e,t){return this.update(e,t)}update(e,t){return this.render(...t)}};var At=new Map,J=new WeakMap;function Ei(i){let e=At.get(i);return e||(e=new IntersectionObserver(t=>{for(let r of t)for(let s of J.get(r.target)??[])s(r.isIntersecting)},{rootMargin:i}),At.set(i,e)),e}function Ti(i,e,t="0px"){if(typeof IntersectionObserver>"u")return e(!0),()=>{};let r=J.get(i);r||J.set(i,r=new Set),r.add(e);let s=Ei(t);return s.observe(i),()=>{let n=J.get(i);n?.delete(e),(!n||n.size===0)&&(J.delete(i),s.unobserve(i))}}var fe=class{constructor(e,t={}){this.visible=!1,this._host=e,this._rootMargin=t.rootMargin??"0px",this._target=t.target,this._onChange=t.onChange,e.addController(this)}hostConnected(){this.observe()}hostDisconnected(){this._stop?.(),this._stop=void 0,this.visible=!1}observe(){this._stop?.();let e=this._target?this._target():this._host;e&&(this._stop=Ti(e,t=>{t!==this.visible&&(this.visible=t,this._onChange?.(t),this._host.requestUpdate())},this._rootMargin))}};var Ci='button, a[href], [role="radio"], [role="option"], [role="tab"], summary, [data-press]';function St(i){let e=null,t=0,r=["pointerup","pointercancel","dragstart","contextmenu"],s=l=>{let a=l?window.addEventListener.bind(window):window.removeEventListener.bind(window);for(let c of r)a(c,n,!0);a("scroll",n,{capture:!0,passive:!0})};function n(){window.clearTimeout(t);let l=e;e=null,s(!1),l&&window.requestAnimationFrame(()=>window.requestAnimationFrame(()=>l.removeAttribute("data-pressed")))}let o=l=>{let a=l;if(!(a.pointerType==="mouse"&&a.button!==0)){for(let c of a.composedPath())if(!(!(c instanceof HTMLElement)||!c.matches(Ci))){if(c.disabled||c.getAttribute("aria-disabled")==="true")return;n(),e=c,c.setAttribute("data-pressed",""),t=window.setTimeout(n,1500),s(!0);return}}};return i.addEventListener("pointerdown",o,{capture:!0,passive:!0}),()=>{i.removeEventListener("pointerdown",o,!0),n()}}function Et(){let i=document.activeElement;for(;i instanceof HTMLElement&&i.shadowRoot?.activeElement;)i=i.shadowRoot.activeElement;return i instanceof HTMLElement?i:null}function Tt(i){return i instanceof HTMLTextAreaElement?!0:i instanceof HTMLInputElement?["text","search","email","url","tel","password","number",""].includes(i.type):i instanceof HTMLElement&&i.isContentEditable}var{I:Kr}=gt;var Mi={},Ct=(i,e=Mi)=>i._$AH=e;var Mt=kt(class extends pe{constructor(){super(...arguments),this.key=d}render(i,e){return this.key=i,e}update(i,[e,t]){return e!==this.key&&(Ct(i),this.key=e),t}});var Lt="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z",Pt="M20,12A8,8 0 0,1 12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4C12.76,4 13.5,4.11 14.2,4.31L15.77,2.74C14.61,2.26 13.34,2 12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12M7.91,10.08L6.5,11.5L11,16L21,6L19.59,4.58L11,13.17L7.91,10.08Z",Dt="M11,15H13V17H11V15M11,7H13V13H11V7M12,2C6.47,2 2,6.5 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20Z";var Ne={standard:4e3,action:5e3,error:8e3},Ht=0;function Li(){return Ht+=1,`lu-toast-${Ht}`}function Pi(i,e,t){let r=i==="error"?Ne.error:Ne.standard;if(e!==void 0&&!Number.isNaN(e)&&e>=0){if(e===0||e===1/0)return 0;r=e}return t?Math.max(r,Ne.action):r}var me=class{constructor(e={}){this._current=null,this._waiting=[],this._generation=0,this._timer=null,this._deadline=0,this._remaining=0,this._holds=new Set,this._scheduler=e.scheduler??wt,this._onChange=e.onChange}get current(){return this._current?.toast??null}get pending(){return this._waiting.length}show(e){let t=e.id??Li(),r={id:t,dismiss:()=>this.dismiss(t)};if(!e.message)return r;let s=e.actionLabel??"",n=e.onAction,o=s!==""&&n!==void 0,l={id:t,message:e.message,kind:e.kind??"info",actionLabel:o?s:"",onAction:o?n:void 0,durationMs:Pi(e.kind,e.durationMs,o)};if(this._current?.toast.id===t)return this._present(l),r;let a=this._waiting.findIndex(c=>c.id===t);return a>=0?this._waiting[a]=l:this._current?this._waiting.push(l):this._present(l),r}dismiss(e){if(e===void 0||this._current?.toast.id===e){this._current&&this._closeCurrent();return}this._waiting=this._waiting.filter(t=>t.id!==e)}pause(e){if(this._holds.has(e))return;let t=this._holds.size===0;this._holds.add(e),t&&this._timer!==null&&(this._remaining=Math.max(0,this._deadline-this._scheduler.now()),this._clearTimer())}resume(e){!this._holds.delete(e)||this._holds.size>0||this._current&&this._current.toast.durationMs>0&&this._arm(this._remaining)}runAction(){let e=this._current?.entry.onAction;return e?(this._closeCurrent(),e(),!0):!1}takeAll(){let e=this._current?[this._current.entry,...this._waiting]:[...this._waiting];return this.clear(),e.map(t=>({id:t.id,message:t.message,kind:t.kind,actionLabel:t.actionLabel,onAction:t.onAction,durationMs:t.durationMs}))}clear(){this._clearTimer(),this._waiting=[],this._holds.clear(),this._current&&(this._current=null,this._onChange?.(null))}_present(e){this._clearTimer(),this._generation+=1,this._current={toast:{id:e.id,message:e.message,kind:e.kind,actionLabel:e.actionLabel,durationMs:e.durationMs,generation:this._generation},entry:e},this._remaining=e.durationMs,e.durationMs>0&&this._holds.size===0&&this._arm(e.durationMs),this._onChange?.(this._current.toast)}_closeCurrent(){this._clearTimer(),this._current=null;let e=this._waiting.shift();e?this._present(e):this._onChange?.(null)}_arm(e){this._clearTimer();let t=this._generation;this._deadline=this._scheduler.now()+e,this._timer=this._scheduler.setTimeout(()=>{this._current?.toast.generation===t&&(this._timer=null,this._closeCurrent())},e)}_clearTimer(){this._timer!==null&&(this._scheduler.clearTimeout(this._timer),this._timer=null)}};var Rt=new Set;function It(i){return Rt.add(i),()=>{Rt.delete(i)}}function Ot(){return typeof HTMLElement<"u"&&"popover"in HTMLElement.prototype}var N=class extends v{constructor(){super(),this._queue=new me({onChange:e=>this._onChange(e)}),this._watchingVisibility=!1,this._onVisibility=()=>{document.hidden?this._queue.pause("hidden"):this._queue.resume("hidden")},this._holdPointer=()=>this._queue.pause("pointer"),this._releasePointer=()=>this._queue.resume("pointer"),this._holdFocus=()=>this._queue.pause("focus"),this._releaseFocus=e=>{e.relatedTarget instanceof Node&&this.renderRoot.contains(e.relatedTarget)||this._queue.resume("focus")},this._runAction=()=>{this._queue.runAction()},this._dismiss=()=>this._queue.dismiss(),this.dismissLabel="Dismiss",this._view=null,this._announce=""}connectedCallback(){super.connectedCallback(),this._unregister=It(this)}disconnectedCallback(){super.disconnectedCallback(),this._unregister?.(),this._unregister=void 0,this._queue.clear(),clearTimeout(this._leaveTimer),this._view=null}show(e){return this._queue.show(e)}dismiss(e){this._queue.dismiss(e)}takeAll(){return this._queue.takeAll()}_onChange(e){if(clearTimeout(this._leaveTimer),this._queue.resume("pointer"),this._queue.resume("focus"),e){this._view={toast:e,leaving:!1},this._announce=e.message,this._watchVisibility(!0);return}this._announce="",this._watchVisibility(!1),this._view&&(this._view={toast:this._view.toast,leaving:!0},this._leaveTimer=setTimeout(()=>{this._view=null},$t.exit))}_watchVisibility(e){e!==this._watchingVisibility&&(this._watchingVisibility=e,e?(document.addEventListener("visibilitychange",this._onVisibility),this._onVisibility()):(document.removeEventListener("visibilitychange",this._onVisibility),this._queue.resume("hidden")))}updated(e){if(!e.has("_view"))return;let t=this.renderRoot.querySelector(".toast");t&&Ot()&&!t.matches(":popover-open")&&t.showPopover()}_renderToast(e){let{toast:t,leaving:r}=e,s=t.kind==="success"?y(Pt,"icon mark"):t.kind==="error"?y(Dt,"icon mark"):d;return u`<div class="toast ${t.kind}${r?" leaving":""}" popover=${Ot()?"manual":d}
      @pointerenter=${this._holdPointer} @pointerleave=${this._releasePointer} @focusin=${this._holdFocus} @focusout=${this._releaseFocus}>
      ${s}
      <span class="message">${t.message}</span>
      ${t.actionLabel?u`<button class="text-button action" type="button" @click=${this._runAction}>${t.actionLabel}</button>`:d}
      <button class="icon-button dismiss" type="button" aria-label=${this.dismissLabel} @click=${this._dismiss}>${y(Lt)}</button>
    </div>`}render(){let e=this._view;return u`<div class="sr-only" role="status" aria-live="polite" aria-atomic="true">${this._announce}</div>${e?Mt(e.toast.generation,this._renderToast(e)):d}`}};N.luName="toast";N.properties={dismissLabel:{type:String,attribute:"dismiss-label"},_view:{state:!0},_announce:{state:!0}};N.styles=[C,he,m`
      :host { display: contents; }
      .toast {
        position: fixed; inset: auto auto calc(max(var(--lu-bottom-bar, 0px), var(--lu-safe-bottom, 0px)) + var(--lu-space-4)) 50%; translate: -50% 0;
        display: flex; align-items: center; gap: var(--lu-space-2); width: max-content; max-width: min(560px, calc(100vw - 2 * var(--lu-space-4)));
        margin: 0; padding: var(--lu-space-1) var(--lu-space-1) var(--lu-space-1) var(--lu-space-4); overflow: visible;
        border: 1px solid var(--lu-edge-raised); border-radius: var(--lu-radius-row); color: var(--lu-ink); background: var(--lu-sheet);
        box-shadow: var(--lu-highlight-rest), var(--lu-shadow-raised); font: 500 var(--lu-type-label)/1.35 var(--lu-font);
        animation: toast-in var(--lu-motion-layer) var(--lu-ease) both;
      }
      .toast:not([popover]) { z-index: var(--lu-z-popup); }
      .toast[popover]:not(:popover-open) { display: none; }
      .toast.leaving { pointer-events: none; animation: toast-out var(--lu-motion-exit) var(--lu-ease-exit) both; }
      .mark { --lu-icon: 20px; }
      .success .mark { color: var(--lu-positive); }
      .error .mark { color: var(--lu-danger); }
      .message { min-width: 0; overflow-wrap: anywhere; }
      .action, .dismiss { flex: none; }
      @keyframes toast-in { from { opacity: 0; transform: translateY(var(--lu-travel-toast)); } }
      @keyframes toast-out { to { opacity: 0; transform: translateY(var(--lu-travel-toast)); } }
    `];function Nt(i,e){return i==="none"&&e==="coarse"?"touch":i==="hover"&&e==="fine"?"fine":"mixed"}function ee(i,e,t,r){return i>=e-(t?r:0)}function Di(i,e,t){if(e)return"rail";let r=_.hysteresis;return ee(i,_.wide,t==="tabs",r)?"tabs":ee(i,_.compact,t==="tabs"||t==="pills",r)?"pills":"bottom"}function Ut(i,e){let t=_.hysteresis,r=i.pointer==="touch",s=i.height<=_.short+(e?.short?t:0),n=i.viewportWidth??i.width,o=ee(n,_.wide,e?.profile==="smart",t),l=i.height>=_.smartMinHeight-(e?.profile==="smart"?t:0),a;return r&&s&&o&&l?a="smart":!ee(i.width,_.phone,e?.profile&&e.profile!=="phone",t)||r&&s?a="phone":r||!ee(i.width,_.wide,e?.profile==="desktop",t)?a="tablet":a="desktop",{profile:a,short:s,touch:r,nav:Di(i.width,s,e?.nav)}}function Hi(){return Tt(Et())}function Ri(){if(typeof matchMedia!="function")return"mixed";let i=matchMedia("(hover: hover)").matches?"hover":matchMedia("(hover: none)").matches?"none":void 0,e=matchMedia("(pointer: fine)").matches?"fine":matchMedia("(pointer: coarse)").matches?"coarse":"none";return Nt(i,e)}var ge=class{constructor(e,t={}){this.width=0,this.height=0,this.state={profile:"tablet",short:!1,touch:!1,nav:"pills"},this._resolved=!1,this._frame=0,this._refresh=()=>{this._apply(this._host.clientWidth)},this._host=e,this._card=t.mode==="card",this._onChange=t.onChange,e.addController(this)}hostConnected(){typeof ResizeObserver<"u"&&(this._observer=new ResizeObserver(()=>this._schedule()),this._observer.observe(this._host)),this._card||(window.addEventListener("resize",this._refresh),window.addEventListener("orientationchange",this._refresh)),this._apply(this._host.clientWidth)}hostDisconnected(){this._observer?.disconnect(),this._observer=void 0,this._frame&&window.cancelAnimationFrame(this._frame),this._frame=0,window.removeEventListener("resize",this._refresh),window.removeEventListener("orientationchange",this._refresh)}measure(){this._apply(this._host.clientWidth)}_schedule(){this._frame||(this._frame=window.requestAnimationFrame(()=>{this._frame=0,this._apply(this._host.clientWidth)}))}_apply(e){let t=Math.round(e);if(t<=0)return;let r=this.height,s=this._card?1e3:Math.round(window.innerHeight);!this._card&&this._resolved&&s<r&&Hi()&&(s=r);let n=Ri(),o=this._card?t:Math.round(window.innerWidth),l=Ut({width:t,height:s,viewportWidth:o,pointer:n},this._resolved?this.state:void 0),a=this.state;if(!(!this._resolved||Math.abs(t-this.width)>1||s!==this.height||l.profile!==a.profile||l.short!==a.short||l.touch!==a.touch||l.nav!==a.nav))return;this.width=t,this.height=s,this.state=l,this._resolved=!0;let p=this._host;p.setAttribute("data-lu-profile",l.profile),p.toggleAttribute("data-lu-short",l.short),p.toggleAttribute("data-lu-touch",l.touch),this._card?p.removeAttribute("data-lu-nav"):p.setAttribute("data-lu-nav",l.nav),p.requestUpdate(),this._onChange?.(l)}};var zt=m`
  :host {
    /* ---- colour roles, resolved from the host theme ---- */
    --lu-accent: var(--primary-color);
    --lu-accent-ink: var(--text-primary-color, var(--primary-background-color));
    --lu-ink: var(--primary-text-color);
    --lu-ink-2: var(--secondary-text-color, var(--primary-text-color));
    --lu-ink-3: var(--disabled-text-color, var(--secondary-text-color));
    --lu-ink-readable: var(--primary-text-color);
    --lu-positive: var(--success-color, var(--state-active-color, var(--primary-color)));
    --lu-warning: var(--warning-color, var(--primary-color));
    --lu-danger: var(--error-color, var(--primary-color));
    --lu-info: var(--info-color, var(--primary-color));
    --lu-live: var(--error-color, var(--primary-color));
    --lu-canvas: var(--primary-background-color);
    --lu-card: var(--ha-card-background, var(--card-background-color));
    --lu-glass: var(--lu-card);
    /* What Home Assistant's own dialogs are made of: a surface that stays readable when the theme's cards are glass. */
    --lu-sheet: var(--ha-dialog-surface-background, var(--mdc-theme-surface, var(--card-background-color)));
    --lu-edge: var(--ha-card-border-color, var(--divider-color));
    --lu-tile: color-mix(in srgb, var(--primary-text-color) 6%, transparent);
    --lu-glass-raised: color-mix(in srgb, var(--primary-text-color) 12%, transparent);
    --lu-edge-raised: color-mix(in srgb, var(--primary-text-color) 22%, transparent);
    --lu-track-off: color-mix(in srgb, var(--primary-text-color) 16%, transparent);
    --lu-track-readable: color-mix(in srgb, var(--primary-text-color) 60%, transparent);
    --lu-accent-soft: color-mix(in srgb, var(--primary-color) 18%, transparent);
    --lu-scrim: color-mix(in srgb, var(--primary-background-color) 70%, transparent);
    --lu-focus: var(--primary-text-color);
    --lu-focus-ink: var(--primary-background-color);
    --lu-focus-wash: color-mix(in srgb, var(--primary-text-color) 7%, transparent);
    /* A near-opaque reading surface for text that sits on photos, video or a scrolling page (uncontrolled backgrounds). */
    --lu-reading: color-mix(in srgb, var(--primary-background-color) 88%, transparent);
    /* The app bar: Home Assistant's header colours over an opaque base, so it stays readable over scrolling content in glass themes. */
    --lu-bar-ink: var(--app-header-text-color, var(--primary-text-color));
    --lu-bar-tint: var(--app-header-background-color, var(--card-background-color));
    --lu-bar-edge: var(--app-header-border-bottom, 1px solid var(--lu-edge));

    /* ---- materials (LANGUAGE.md section 2) ---- */
    --lu-material-canvas: var(--lu-canvas);
    --lu-material-sheet: var(--lu-card);
    --lu-material-card: var(--lu-card);
    --lu-material-well: color-mix(in srgb, var(--primary-background-color) 30%, transparent);
    --lu-material-control: var(--lu-focus-wash);
    --lu-material-overlay: var(--lu-sheet);
    --lu-material-edge: var(--lu-edge);
    --lu-material-edge-width: var(--ha-card-border-width, 1px);
    --lu-material-hover-wash: color-mix(in srgb, var(--primary-text-color) 4%, transparent);
    --lu-material-selected-wash: var(--lu-material-hover-wash);
    --lu-material-press-wash: color-mix(in srgb, var(--primary-text-color) 10%, transparent);
    --lu-material-disabled-opacity: .55;

    /* ---- shape, space, targets ---- */
    --lu-radius-card: var(--ha-card-border-radius, 24px);
    --lu-radius-sheet: max(var(--lu-radius-card), 28px);
    --lu-radius-tile: max(calc(var(--lu-radius-card) - 4px), 8px);
    --lu-radius-row: max(calc(var(--lu-radius-card) - 6px), 8px);
    --lu-radius-control: max(calc(var(--lu-radius-card) - 10px), 6px);
    --lu-radius-pill: 999px;
    --lu-target: 48px;
    --lu-row: 56px;
    --lu-space-1: 4px;
    --lu-space-2: 8px;
    --lu-space-3: 12px;
    --lu-space-4: 16px;
    --lu-space-5: 20px;
    --lu-space-6: 24px;
    --lu-space-7: 32px;
    --lu-space-8: 40px;
    --lu-edge-x: 16px;
    --lu-edge-y: 16px;
    --lu-gutter: 16px;
    --lu-blur: 0px;
    /* Glass themes blur what is behind Home Assistant's own dialogs; sheets follow the same variables (T0 adds none of its own). */
    --lu-sheet-blur: var(--ha-dialog-surface-backdrop-filter, none);
    --lu-scrim-blur: var(--ha-dialog-scrim-backdrop-filter, none);

    /* ---- light, depth, focus ---- */
    --lu-highlight-rest: inset 0 1px 0 color-mix(in srgb, var(--primary-text-color) 7%, transparent);
    --lu-highlight-raised: inset 0 1px 0 color-mix(in srgb, var(--primary-text-color) 18%, transparent);
    /* Shadows: rest is the theme's own card shadow (never a second one); raised, pressed and overlay are neutral black lighting, readable on light and dark. */
    --lu-shadow-rest: var(--ha-card-box-shadow, none);
    --lu-shadow-raised: 0 10px 24px rgba(0, 0, 0, .22);
    --lu-shadow-pressed: 0 4px 10px rgba(0, 0, 0, .18);
    --lu-shadow-overlay: var(--dialog-box-shadow, 0 16px 48px rgba(0, 0, 0, .28));
    --lu-neumorphic-light: color-mix(in srgb, var(--primary-text-color) 8%, transparent);
    --lu-neumorphic-shade: color-mix(in srgb, var(--primary-background-color) 30%, transparent);
    --lu-neumorphic-raised: -2px -2px 4px var(--lu-neumorphic-light), 2px 2px 4px var(--lu-neumorphic-shade);
    --lu-neumorphic-inset: inset 2px 2px 4px var(--lu-neumorphic-shade), inset -2px -2px 4px var(--lu-neumorphic-light);
    --lu-sheen: linear-gradient(135deg, var(--lu-material-hover-wash), transparent 60%);
    /* Focus lands as light on the existing material: a lit edge, a faint wash and a 2px landing bar in ink. */
    --lu-focus-indicator: 2px;
    --lu-focus-indicator-inset: 12px;
    --lu-focus-scroll-clearance: 12px;
    --lu-focus-ring: var(--lu-highlight-raised), inset 0 0 0 999px var(--lu-focus-wash), inset 0 calc(var(--lu-focus-indicator) * -1) 0 var(--lu-ink);

    /* ---- type ---- */
    --lu-font: var(--ha-font-family-body, var(--paper-font-body1_-_font-family, inherit));
    --lu-type-display: 56px;
    --lu-type-title: 24px;
    --lu-type-body: 16px;
    --lu-type-label: 14px;
    --lu-type-caption: 12px;
    --lu-type-numeral: tabular-nums;
    --lu-type-numeral-size: 20px;

    /* ---- motion ---- */
    --lu-ease: cubic-bezier(.33, 1, .68, 1);
    --lu-ease-press: cubic-bezier(.2, 0, 0, 1);
    --lu-ease-exit: cubic-bezier(.4, 0, 1, 1);
    --lu-motion-press: 90ms;
    --lu-motion-label: 120ms;
    --lu-motion-focus: 150ms;
    --lu-motion-card: 180ms;
    --lu-motion-layer: 220ms;
    --lu-motion-scroll: 300ms;
    --lu-motion-exit: 180ms;
    --lu-motion-reduce: 120ms;
    --lu-motion-reorder: 600ms;
    --lu-hold: 1500ms;
    --lu-scale-pressed: .97;
    --lu-scale-raised-row: 1.02;
    --lu-scale-raised-card: 1.03;
    --lu-scale-raised-button: 1.04;
    --lu-scale-raised-tile: 1.12;
    --lu-lift-raised: 4px;
    --lu-travel-layer: 16px;
    --lu-travel-drawer: 24px;
    --lu-travel-toast: 8px;

    /* ---- effect permissions (tier T0: nothing extra) ---- */
    --lu-tier-cached-blur: 0;
    --lu-tier-live-blur: 0;
    --lu-tier-sheen: 0;
    --lu-tier-soft-shadow: 0;
    --lu-tier-neumorphic: 0;
    --lu-tier-ambient: 0;

    /* ---- safe areas: Home Assistant's own tokens (the content insets exclude its sidebar) ---- */
    --lu-safe-top: var(--safe-area-inset-top, env(safe-area-inset-top, 0px));
    --lu-safe-bottom: var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px));
    --lu-safe-left: var(--safe-area-content-inset-left, var(--safe-area-inset-left, env(safe-area-inset-left, 0px)));
    --lu-safe-right: var(--safe-area-content-inset-right, var(--safe-area-inset-right, env(safe-area-inset-right, 0px)));

    /* ---- shell: sizes the app shell publishes and consumers can build on ---- */
    --lu-app-bar: 56px;
    /* Measured by the shell: the whole sticky top chrome (app bar + pills row), the fixed bottom bar incl. its safe area, the rail width. */
    --lu-top-chrome: var(--lu-app-bar);
    --lu-bottom-bar: 0px;
    --lu-rail: 72px;
    --lu-rail-w: 0px;
    --lu-content-max: 1600px;
    --lu-content-max-text: 1100px;
    --lu-tile-min: 176px;
    --lu-tile-min-camera: 360px;
    --lu-tile-min-species: 176px;
    --lu-tile-min-visit: 280px;
    --lu-tile-max: 560px;
    --lu-sheet-max: 90dvh;
    /* Stacking bands: all below Home Assistant's own sidebar and drawer (6) and dialogs. */
    --lu-z-content: 0;
    --lu-z-raised: 1;
    --lu-z-sticky: 2;
    --lu-z-chrome: 3;
    --lu-z-popup: 4;
  }
  :host([data-lu-profile="phone"]) { --lu-row: 56px; --lu-type-display: 48px; --lu-type-title: 24px; --lu-type-body: 16px; --lu-type-label: 14px; --lu-type-caption: 12px; --lu-edge-x: 16px; --lu-edge-y: 16px; --lu-gutter: 12px; }
  :host([data-lu-profile="tablet"]) { --lu-row: 56px; --lu-type-display: 56px; --lu-type-title: 28px; --lu-type-body: 16px; --lu-type-label: 16px; --lu-type-caption: 13px; --lu-edge-x: 24px; --lu-edge-y: 24px; --lu-gutter: 24px; }
  :host([data-lu-profile="desktop"]) { --lu-row: 52px; --lu-type-display: 56px; --lu-type-title: 28px; --lu-type-body: 16px; --lu-type-label: 14px; --lu-type-caption: 12px; --lu-edge-x: 32px; --lu-edge-y: 24px; --lu-gutter: 24px; }
  :host([data-lu-profile="smart"]) { --lu-target: 64px; --lu-row: 64px; --lu-type-display: 72px; --lu-type-title: 28px; --lu-type-body: 20px; --lu-type-label: 18px; --lu-type-caption: 16px; --lu-edge-x: 24px; --lu-edge-y: 20px; --lu-gutter: 16px; }
  :host([data-lu-short]) { --lu-app-bar: 48px; --lu-sheet-max: 94dvh; --lu-edge-y: 12px; }
  @media (prefers-reduced-motion: reduce) {
    :host { --lu-scale-pressed: 1; --lu-scale-raised-row: 1; --lu-scale-raised-card: 1; --lu-scale-raised-button: 1; --lu-scale-raised-tile: 1; --lu-lift-raised: 0px; --lu-travel-layer: 0px; --lu-travel-drawer: 0px; --lu-travel-toast: 0px; --lu-motion-press: 0ms; --lu-motion-focus: 0ms; --lu-motion-card: 0ms; --lu-motion-layer: 120ms; --lu-motion-exit: 120ms; --lu-motion-scroll: 0ms; }
  }
`;var A=class extends v{get panelWidth(){return this._profile?.width??0}get profile(){return this._profile?.state}constructor(){super(),this._profile=null,this._profileMode=null,this._stopPresses=null,this._onToast=e=>{let t=this.renderRoot.querySelector("[data-toast]");t&&(t.show(e.detail),e.preventDefault(),e.stopPropagation())},this.mode="card"}connectedCallback(){this._syncProfile(),super.connectedCallback(),this.addEventListener("lu-toast",this._onToast),this._stopPresses??=St(this)}disconnectedCallback(){super.disconnectedCallback(),this.removeEventListener("lu-toast",this._onToast),this._stopPresses?.(),this._stopPresses=null}willUpdate(e){e.has("mode")&&this._syncProfile()}_syncProfile(){this._profile&&this._profileMode===this.mode||(this._profile&&(this._profile.hostDisconnected(),this.removeController(this._profile)),this._profile=new ge(this,{mode:this.mode==="panel"?"panel":"card",onChange:e=>{this.emit("lu-profile-change",e)}}),this._profileMode=this.mode)}render(){return f`<slot></slot><${this.luTag("toast")} data-toast></${this.luTag("toast")}>`}};A.luName="root";A.luDeps=[N];A.properties={mode:{type:String,reflect:!0}};A.styles=[zt,C,m`
    :host { display: block; container-type: inline-size; color: var(--lu-ink); font-family: var(--lu-font); }
  `];function Ft(i){let e=new Date(i);return new Date(e.getFullYear(),e.getMonth(),e.getDate()).getTime()}function Vt(i,e=Date.now(),t){let r=e-i;if(!(r>=6e4))return"just now";if(r<36e5)return`${Math.floor(r/6e4)} min ago`;if(r<864e5)return`${Math.floor(r/36e5)} h ago`;if(Math.round((Ft(e)-Ft(i))/864e5)<=1)return"yesterday";let n=new Date(i).getFullYear()===new Date(e).getFullYear();return new Date(i).toLocaleDateString(t,n?{month:"short",day:"numeric"}:{year:"numeric",month:"short",day:"numeric"})}var Ii=3e4,Oi={rows:3,thumbs:4,tiles:6,text:3},Bt={loading:"",empty:"mdi:inbox-outline",error:"mdi:alert-circle-outline",stale:"mdi:clock-alert-outline"},S=class extends v{constructor(){super(),this._inView=new fe(this),this.kind="empty",this.variant="rows",this.count=0,this.heading="",this.message="",this.icon="",this.since=0,this.retryLabel="Retry",this.tile="custom",this.ratio="4/3",this.compact=!1,this._hasContent=!1}connectedCallback(){super.connectedCallback(),this._syncTimer()}disconnectedCallback(){super.disconnectedCallback(),this._syncTimer()}updated(){this._syncTimer()}_syncTimer(){let e=this.isConnected&&this.kind==="stale"&&this.since>0&&this._inView.visible;e&&this._timer===void 0?this._timer=setInterval(()=>this.requestUpdate(),Ii):!e&&this._timer!==void 0&&(clearInterval(this._timer),this._timer=void 0)}_contentChanged(e){let t=e.target;this._hasContent=t.assignedNodes({flatten:!0}).some(r=>r.nodeType===Node.ELEMENT_NODE||(r.textContent??"").trim()!=="")}_retry(){this.emit("lu-retry")}_renderSkeleton(){let e=this.count>0?this.count:Oi[this.variant],t=this.heading||"Loading",r=Array.from({length:e},(n,o)=>o),s;if(this.variant==="rows")s=f`<div class="rows" aria-hidden="true">${r.map(()=>f`<div class="row-bone"><span class="bone lead"></span><span class="lines"><span class="bone l1"></span><span class="bone l2"></span></span></div>`)}</div>`;else if(this.variant==="thumbs")s=f`<div class="thumbs" aria-hidden="true">${r.map(()=>f`<span class="thumb-bone"></span>`)}</div>`;else if(this.variant==="tiles"){let n=this.luTag("grid");s=f`<${n} kind=${this.tile} aria-hidden="true">${r.map(()=>f`<div class="tile-bone"><span class="bone art" style=${`aspect-ratio: ${this.ratio}`}></span><span class="bone c1"></span><span class="bone c2"></span></div>`)}</${n}>`}else s=f`<div class="text" aria-hidden="true">${r.map(()=>f`<span class="bone"></span>`)}</div>`;return f`<div role="status"><span class="sr-only">${t}</span>${s}</div>`}_renderMessage(e,t){let r=this.icon||(this.kind==="empty"&&t?"":Bt[this.kind]),s=this.kind==="error"?f`<button class=${t?"text-button":"pill secondary"} type="button" @click=${this._retry}>${this.retryLabel}</button>`:d,n=f`<span class="copy">${this.heading?f`<p class="heading">${this.heading}</p>`:d}${this.message?f`<p class="message">${this.message}</p>`:d}</span>`;return t?f`<div class=${`line ${this._hasContent?"after":""}`} role=${e}>${y(r)}${n}<slot name="action"></slot>${s}</div>`:f`<div class="block" role=${e}>${y(r)}${n}<div class="actions"><slot name="action"></slot>${s}</div></div>`}_renderStale(){let e=this.since>0?f`Showing data from <time datetime=${new Date(this.since).toISOString()}>${Vt(this.since)}</time>`:f`Showing older data`;return f`<div class="line strip before">${y(this.icon||Bt.stale)}<span class="copy"><span>${e}${this.message?f` · ${this.message}`:d}</span></span><slot name="action"></slot></div>`}render(){if(this.kind==="loading")return this._renderSkeleton();if(this.kind==="empty")return this._renderMessage("status",this.compact);let e=f`<slot @slotchange=${this._contentChanged}></slot>`;return this.kind==="stale"?f`${this._renderStale()}${e}`:f`${e}${this._renderMessage("alert",this.compact||this._hasContent)}`}};S.luName="state";S.luDeps=[O];S.properties={kind:{type:String,reflect:!0},variant:{type:String,reflect:!0},count:{type:Number},heading:{type:String},message:{type:String},icon:{type:String},since:{type:Number},retryLabel:{type:String,attribute:"retry-label"},tile:{type:String},ratio:{type:String},compact:{type:Boolean,reflect:!0},_hasContent:{state:!0}};S.styles=[C,he,m`
    :host { display: block; min-width: 0; --lu-state-min: calc(var(--lu-row) * 3); }
    :host([variant="thumbs"]) { --lu-state-min: calc(var(--lu-target) * 2.1875); }
    :host([variant="text"]) { --lu-state-min: calc(var(--lu-type-body) * 3 + var(--lu-space-3) * 2); }

    /* Skeleton: fixed geometry, a flat fill, no animation of any kind. */
    .bone { display: block; border-radius: var(--lu-radius-control); background: var(--lu-tile); }
    .rows { display: grid; }
    .row-bone { display: flex; align-items: center; gap: var(--lu-space-3); height: var(--lu-row); padding-inline: var(--lu-space-3); }
    .row-bone .lead { flex: none; width: 24px; height: 24px; }
    .row-bone .lines { display: grid; flex: 1; gap: var(--lu-space-2); min-width: 0; }
    .row-bone .l1 { width: 60%; height: var(--lu-type-label); }
    .row-bone .l2 { width: 35%; height: var(--lu-type-caption); }
    .thumbs { display: flex; gap: var(--lu-space-3); overflow: hidden; }
    .thumb-bone { flex: none; width: calc(var(--lu-target) * 3.5); aspect-ratio: 16 / 10; border-radius: var(--lu-radius-tile); background: var(--lu-tile); }
    .tile-bone { display: grid; gap: var(--lu-space-2); align-content: start; }
    .tile-bone .art { border-radius: var(--lu-radius-tile); }
    .tile-bone .c1 { width: 70%; height: calc(var(--lu-type-label) * 1.3); }
    .tile-bone .c2 { width: 45%; height: calc(var(--lu-type-caption) * 1.3); }
    .text { display: grid; gap: var(--lu-space-3); }
    .text .bone { height: var(--lu-type-body); }
    .text .bone:last-child { width: 60%; }

    /* Empty and error: a centred block with the reason and a next step (never a card inside a card). */
    .block { display: grid; justify-items: center; align-content: center; gap: var(--lu-space-3); min-height: var(--lu-state-min); padding: var(--lu-space-6) var(--lu-space-4); color: var(--lu-ink-2); text-align: center; }
    .block .icon { --lu-icon: 40px; color: var(--lu-ink-3); }
    :host([kind="error"]) .icon { color: var(--lu-danger); }
    .copy { display: grid; gap: var(--lu-space-1); justify-items: center; min-width: 0; }
    .heading { margin: 0; color: var(--lu-ink); font: 600 var(--lu-type-title)/1.3 var(--lu-font); overflow-wrap: anywhere; }
    .message { max-width: 42ch; margin: 0; font: 400 var(--lu-type-body)/1.5 var(--lu-font); overflow-wrap: anywhere; }
    .actions { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--lu-space-2); }
    .actions:empty { display: none; }

    /* The same content as one line: used by compact states and whenever last-good content stays visible. */
    .line { display: flex; flex-wrap: wrap; align-items: center; gap: var(--lu-space-1) var(--lu-space-3); min-height: var(--lu-target); color: var(--lu-ink-2); font: 400 var(--lu-type-label)/1.4 var(--lu-font); }
    .line .icon { --lu-icon: 20px; color: var(--lu-ink-3); }
    :host([kind="error"]) .line .icon { color: var(--lu-danger); }
    .line .heading { font: 600 var(--lu-type-label)/1.4 var(--lu-font); }
    .line .message { max-width: none; font: inherit; }
    .line .copy { display: flex; flex-wrap: wrap; gap: var(--lu-space-1) var(--lu-space-2); justify-items: start; }
    .strip { padding-inline: var(--lu-space-3); border-radius: var(--lu-radius-control); background: var(--lu-tile); }
    .after { margin-top: var(--lu-space-2); }
    .before { margin-bottom: var(--lu-space-2); }
  `];var Ue="custom:therafree-card";function E(i){let e={type:Ue},t=typeof i?.device=="string"?i.device.trim():"";t&&(e.device=t);let r=typeof i?.image=="string"?i.image.trim():"";return r&&(e.image=r,e.image_fit=i?.image_fit==="cover"?"cover":"contain"),i?.show_history===!1&&(e.show_history=!1),e}var Gt=["battery","speed","percussions","last_used","last_session","used_today","last_seen","signal","switched_on","running","charging","needs_charge"],ve="therafree/list",Yt="therafree/subscribe";var Ni=i=>{let e=new Date(i);return e.setHours(0,0,0,0),e.getTime()},qt=i=>{let e=new Date(i);return e.setDate(e.getDate()+1),e.getTime()};function Ui(i){if(typeof i.lc=="number")return i.lc*1e3;if(typeof i.lu=="number")return i.lu*1e3;let e=i.last_changed??i.last_updated,t=e?Date.parse(e):NaN;return Number.isFinite(t)?t:void 0}function ze(i,e=7){let t=Ni(i);for(let r=1;r<e;r++){let s=new Date(t);s.setDate(s.getDate()-1),t=s.getTime()}return t}function Wt(i,e,t=7){let r=ze(e,t),s=[];for(let o=r;o<=e;o=qt(o))s.push({day:o,minutes:0});let n=i.map(o=>({at:Ui(o),on:(o.s??o.state)==="on"})).filter(o=>o.at!==void 0).sort((o,l)=>o.at-l.at);for(let o=0;o<n.length;o++){if(!n[o].on)continue;let l=Math.max(n[o].at,r),a=Math.min(n[o+1]?.at??e,e);for(let c of s){let p=qt(c.day),h=Math.min(a,p)-Math.max(l,c.day);h>0&&(c.minutes+=h/6e4)}}return s}var jt=i=>{let e=new Date(i);return e.setHours(0,0,0,0),e.getTime()};function Fe(i,e,t){let r=e-i;if(!(r>=6e4))return"just now";if(r<36e5)return`${Math.floor(r/6e4)} min ago`;if(r<864e5)return`${Math.floor(r/36e5)} h ago`;if(Math.round((jt(e)-jt(i))/864e5)<=1)return"yesterday";let n=new Date(i).getFullYear()===new Date(e).getFullYear();return new Date(i).toLocaleDateString(t,n?{month:"short",day:"numeric"}:{year:"numeric",month:"short",day:"numeric"})}function Ve(i){let e=Math.max(0,Math.round(i));if(e<60)return`${e} s`;let t=Math.round(e/60);if(t<60)return`${t} min`;let r=Math.floor(t/60);return t%60?`${r} h ${t%60} min`:`${r} h`}var ye=i=>Math.round(i)===0?"0 min":Ve(i*60),Kt=(i,e)=>Math.round(i).toLocaleString(e);function be(i){if(!i)return;let e=Date.parse(i);return Number.isFinite(e)?e:void 0}function B(i){if(i==null||i===""||i==="unknown"||i==="unavailable")return;let e=Number(i);return Number.isFinite(e)?e:void 0}var zi=1e3,Fi=3,Xt={kind:"nodevice",title:"Theragun",phase:"off",speed:0,charging:!1,low:!1,battery:void 0,lastSeen:void 0,pills:[],percussions:void 0,pressure:void 0,usedToday:void 0,lastSession:void 0,lastUsed:void 0},Be=(i,e=Xt.title)=>({...Xt,kind:i,title:e});function Zt({device:i,states:e,live:t}){if(!i)return Be("nodevice");let r=i.entity_ids,s=Ae=>{let q=r[Ae];return q?e[q]?.state:void 0};if(["battery","switched_on","last_seen"].every(Ae=>{let q=s(Ae);return q===void 0||q==="unavailable"})&&!t?.connected)return Be("unavailable",i.title);let o=t?.connected===!0,l=Vi(t,s("battery")),a=be(t?.last_seen)??be(s("last_seen")),c=o||t?.switched_on===!0||s("switched_on")==="on";if(!c&&l===void 0&&a===void 0)return Be("neverseen",i.title);let p=t?.state==="running"||t?.state==="preset_running",h=c&&(o?p:s("running")==="on"),b=t?.speed_level??B(s("speed")),g=h?Math.min(Fi,Math.max(1,Math.round(b??1))):0,T=t?.charging??s("charging")==="on",je=s("needs_charge")==="on",ke=h?"running":c?"on":"off",ci=h?t?.setpoint_rpm??B(s("percussions"))??void 0:void 0,Ke=h?t?.force??void 0:void 0,z=[];return ke==="running"?z.push({label:`Running speed ${g}`,tone:"live",icon:"tf:running"}):ke==="on"?z.push({label:"On",tone:"info",icon:"tf:on"}):z.push({label:"Off",tone:"neutral",icon:"tf:off"}),T&&z.push({label:"Charging",tone:"positive",icon:"mdi:lightning-bolt"}),je&&!T&&z.push({label:"Needs charge",tone:"warning",icon:"mdi:alert-circle-outline"}),{kind:"ready",title:i.title,phase:ke,speed:g,charging:T,low:je,battery:l,lastSeen:a,pills:z,percussions:ci,pressure:Ke===void 0?void 0:Math.min(1,Math.max(0,Ke/zi)),usedToday:B(s("used_today")),lastSession:B(s("last_session")),lastUsed:be(s("last_used"))}}function Vi(i,e){let t=i?.connected&&typeof i.battery=="number"?i.battery:B(e);return t===void 0?void 0:Math.min(100,Math.max(0,Math.round(t)))}var Bi=10*6e4,Gi=6e4;function Ge(i){let e=new Map;for(let t of Object.values(i.entities??{})){if(!t||t.platform!=="therafree")continue;let r=[...Gt].sort((o,l)=>l.length-o.length).find(o=>t.entity_id.endsWith(`_${o}`));if(!r)continue;let s=t.device_id??"",n=e.get(s);n||(n={entry_id:s,title:"Theragun",address:"",model:"",entity_ids:{}},e.set(s,n)),n.entity_ids[r]=t.entity_id}return[...e.values()]}function Yi(i,e){if(!e)return i[0];let t=e.trim().toLowerCase();return i.find(r=>r.entry_id===e||r.title.toLowerCase()===t||r.address.toLowerCase()===t)}var xe=class{constructor(e={}){this.config=E(void 0);this.historyError=!1;this.listeners=new Set;this.active=!1;this.listing=!1;this.liveToken=0;this.historyAt=0;this.historyKey="";this.fetching=!1;this.deps={now:e.now??(()=>Date.now())}}subscribe(e){return this.listeners.add(e),()=>this.listeners.delete(e)}emit(){for(let e of[...this.listeners])e()}setConfig(e){this.config=E(e),this.sync(),this.emit()}setHass(e){this.hass=e,this.sync(),this.emit()}setActive(e){this.active!==e&&(this.active=e,this.sync(),this.emit())}get device(){return this.devices?Yi(this.devices,this.config.device):void 0}get loading(){return this.devices===void 0}get view(){return Zt({device:this.device,states:this.hass?.states??{},live:this.live})}dispose(){this.active=!1,this.stopSubscription(),this.listeners.clear()}sync(){if(!this.hass)return;if(!this.active){this.stopSubscription();return}this.devices===void 0&&!this.listing&&this.loadList();let e=this.device;e&&(this.liveFor!==e.entry_id&&(this.stopSubscription(),e.entry_id&&this.startSubscription(e.entry_id)),this.config.show_history!==!1&&this.loadHistory(e))}async loadList(){let e=this.hass;if(e){this.listing=!0;try{this.devices=await e.callWS({type:ve})}catch{this.devices=Ge(e)}finally{this.listing=!1}this.sync(),this.emit()}}async startSubscription(e){let t=this.hass;if(!t?.connection)return;let r=++this.liveToken;this.liveFor=e;try{let s=await t.connection.subscribeMessage(n=>{r===this.liveToken&&(this.live=n,this.emit())},{type:Yt,entry_id:e});r!==this.liveToken?await s():this.stopLive=s}catch{r===this.liveToken&&(this.liveFor=void 0)}}stopSubscription(){this.liveToken++;let e=this.stopLive;this.stopLive=void 0,this.liveFor=void 0,this.live=void 0,e&&Promise.resolve(e()).catch(()=>{})}async loadHistory(e){let t=e.entity_ids.running,r=this.hass;if(!t||!r||this.fetching)return;let s=this.deps.now(),n=r.states[t]?.last_changed??"",o=s-this.historyAt;if(!(this.historyFor===e.entry_id)||this.history===void 0||o>Bi||n!==this.historyKey&&o>Gi){this.fetching=!0;try{let c=await r.callWS({type:"history/history_during_period",start_time:new Date(ze(s)).toISOString(),end_time:new Date(s).toISOString(),entity_ids:[t],minimal_response:!0,no_attributes:!0,significant_changes_only:!1});this.history=Wt(c[t]??[],s),this.historyError=!1}catch{this.historyError=!0}finally{this.historyAt=s,this.historyKey=n,this.historyFor=e.entry_id,this.fetching=!1}this.emit()}}};var G="M595.5 202L444.3 202C325.4 202 219.7 307.9 219.7 418.5C219.7 508.4 240 555.4 328.4 632.7L414.7 708.3C443 733.1 497.1 801.2 573.9 801.2L617.1 801.2C694.2 801.2 748.2 733.1 776.6 708.3L862.9 632.7C951.2 555.4 971.3 508.4 971.3 418.5C971.3 307.9 865.9 202 747 202Z",_e="M508 851L683 851C696 869 710 891 723.5 918C723.5 982 671 1040 617 1040L574 1040C520 1040 467.5 982 467.5 918C481 891 495 869 508 851Z",Qt="M536 836H656Q668 836 668 844Q668 852 656 852H536Q524 852 524 844Q524 836 536 836Z",Jt="M572 818H618C626 826 640 833 654 838H537C551 833 564 826 572 818Z",we={rim:66,mark:{x:595.5,y:432}},Y={x:288,y:278,width:615,height:302,radius:150},M={x:572,y:790,width:45,height:50};var te={x:196,y:186,width:800,height:870};var qi="M13 2 3 14h7l-1 8 10-12h-7z",Wi=[386,425,463];function ti(i){let e=s=>`${i.idp??"tf"}-${s}`,t=s=>`url(#${e(s)})`,r=i.phase==="running"?i.speed:0;return u`<svg class="gun" viewBox="${te.x} ${te.y} ${te.width} ${te.height}" preserveAspectRatio="xMidYMid meet"
      data-phase=${i.phase} data-speed=${i.speed} data-charging=${i.charging?"1":"0"} data-low=${i.low?"1":"0"} data-dim=${i.dim?"1":"0"}
      role="img" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id=${e("rim")} x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--g-rim-1)" /><stop offset=".5" style="stop-color:var(--g-rim-2)" /><stop offset="1" style="stop-color:var(--g-rim-3)" /></linearGradient>
      <linearGradient id=${e("sheen")} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22" /><stop offset=".45" stop-color="#fff" stop-opacity="0" /><stop offset="1" stop-color="#fff" stop-opacity=".05" /></linearGradient>
      <linearGradient id=${e("face")} x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--g-face-1)" /><stop offset="1" style="stop-color:var(--g-face-2)" /></linearGradient>
      <linearGradient id=${e("chin")} x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--g-chin-1)" /><stop offset="1" style="stop-color:var(--g-chin-2)" /></linearGradient>
      <linearGradient id=${e("cone")} x1="0" y1="0" x2="1" y2="0"><stop offset="0" style="stop-color:var(--g-cone-1)" /><stop offset=".45" style="stop-color:var(--g-cone-2)" /><stop offset="1" style="stop-color:var(--g-cone-3)" /></linearGradient>
      <linearGradient id=${e("dome")} x1="0" y1="851" x2="0" y2="1040" gradientUnits="userSpaceOnUse"><stop offset="0" style="stop-color:var(--g-dome-1)" /><stop offset=".3" style="stop-color:var(--g-dome-1)" /><stop offset=".4" style="stop-color:var(--g-dome-2)" /><stop offset="1" style="stop-color:var(--g-dome-3)" /></linearGradient>
      <linearGradient id=${e("round")} x1="466" y1="0" x2="725" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#000" stop-opacity=".38" /><stop offset=".22" stop-color="#000" stop-opacity=".05" /><stop offset=".6" stop-color="#000" stop-opacity="0" /><stop offset="1" stop-color="#000" stop-opacity=".42" /></linearGradient>
      <radialGradient id=${e("glint")} gradientUnits="userSpaceOnUse" cx="512" cy="936" r="52" gradientTransform="translate(512 936) scale(1 .85) translate(-512 -936)"><stop offset="0" stop-color="#fff" stop-opacity=".3" /><stop offset="1" stop-color="#fff" stop-opacity="0" /></radialGradient>
      <linearGradient id=${e("rodl")} x1="0" y1="0" x2="1" y2="0"><stop offset="0" style="stop-color:var(--g-cone-3)" /><stop offset="1" style="stop-color:var(--g-cone-2)" /></linearGradient>
      <mask id=${e("m-face")} maskUnits="userSpaceOnUse" x="150" y="150" width="900" height="720"><path d=${G} fill="#fff" stroke="#000" stroke-width=${we.rim*2} /></mask>
      <radialGradient id=${e("halo")} cx="50%" cy="50%" r="50%"><stop offset="0" style="stop-color:var(--tf-accent)" stop-opacity=".30" /><stop offset=".6" style="stop-color:var(--tf-accent)" stop-opacity=".10" /><stop offset="1" style="stop-color:var(--tf-accent)" stop-opacity="0" /></radialGradient>
      <radialGradient id=${e("led")} cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff" stop-opacity=".9" /><stop offset="1" stop-color="#fff" stop-opacity="0" /></radialGradient>
      <clipPath id=${e("clip-body")}><path d=${G} /></clipPath>
      <clipPath id=${e("clip-head")}><path d=${_e} /></clipPath>
    </defs>
    <ellipse class="halo" cx=${595.5} cy="560" rx="440" ry="470" fill=${t("halo")} />
    <g class="plunger">
      <g class="shaft">
        <rect x=${M.x} y=${M.y} width="23" height=${M.height} fill=${t("rodl")} />
        <rect x=${M.x+23} y=${M.y} width=${M.width-23} height=${M.height} style="fill:var(--g-rod)" />
      </g>
      <g class="head">
        <path class="collar" d=${Jt} />
        <path d=${_e} fill=${t("dome")} />
        <g clip-path=${t("clip-head")}>
          <rect x="460" y="846" width="270" height="200" fill=${t("round")} />
          <path class="head-crease" d="M469 920C520 931 560 921 598 924C640 927 684 931 722 919" />
          <rect x="460" y="846" width="270" height="200" fill=${t("glint")} />
        </g>
        <path class="collar" d=${Qt} />
        <path class="outline" d=${_e} />
      </g>
    </g>
    <g class="body">
      <path d=${G} fill=${t("rim")} />
      <g clip-path=${t("clip-body")}>
        <rect x="200" y="190" width="790" height="630" fill=${t("chin")} mask=${t("m-face")} />
        <rect class="panel" x=${Y.x} y=${Y.y} width=${Y.width} height=${Y.height} rx=${Y.radius} fill=${t("face")} />
        <path class="rim-light" d=${G} stroke=${t("sheen")} />
        <rect class="face-tint" x="200" y="190" width="790" height="630" mask=${t("m-face")} />
      </g>
      <g class="mark" transform="translate(${we.mark.x-70} ${we.mark.y-70}) scale(5.83)">
        <path class="bolt" d=${qi} />
      </g>
      <path class="outline" d=${G} />
    </g>
    <g class="side">
      <ellipse class="button-glow" cx="972" cy="425" rx="22" ry="62" fill=${t("halo")} />
      <ellipse class="button" cx="972" cy="425" rx="7.5" ry="37" />
      <circle class="button-dot" cx="972" cy="425" r="2" />
      ${Wi.map((s,n)=>k`<g class="led" data-lit=${n<r?"1":"0"}>
          <circle class="led-glow" cx=${948+(n===1?-1:0)} cy=${s} r="13" fill=${t("led")} />
          <circle class="led-dot" cx=${948+(n===1?-1:0)} cy=${s} r="6.2" />
        </g>`)}
    </g>
  </svg>`}var ii=m`
  .gun {
    --g-rim-1: #6f717a; --g-rim-2: #53565d; --g-rim-3: #44474c;
    --g-face-1: #565a61; --g-face-2: #484b51;
    --g-chin-1: #4a4d53; --g-chin-2: #3d4045;
    --g-cone-1: #4a4d53; --g-cone-2: #3c3f44; --g-cone-3: #2a2c30;
    --g-dome-1: #5a5d63; --g-dome-2: #3b3d42; --g-dome-3: #232427;
    --g-rod: #383b40;
    --g-edge: color-mix(in srgb, var(--primary-text-color, #888) 30%, transparent);
    display: block; width: 100%; height: 100%; overflow: visible;
  }
  .gun .outline { fill: none; stroke: var(--g-edge); stroke-width: 2.4; }
  .gun .rim-light { fill: none; stroke-width: 30; }
  .gun .panel { stroke: #0d0e10; stroke-opacity: .55; stroke-width: 5; }
  .gun .face-tint { fill: var(--tf-warm, #d98a1f); opacity: 0; }
  .gun[data-low="1"] .face-tint { opacity: .14; }
  .gun .collar { fill: var(--g-rod); stroke: var(--g-edge); stroke-width: 2; }
  .gun .head-crease { fill: none; stroke: #0c0d0f; stroke-opacity: .3; stroke-width: 4; stroke-linecap: round; }
  .gun .halo, .gun .button-glow { opacity: 0; }
  .gun .button { fill: #202226; stroke: #3b4a5c; stroke-width: 4.5; }
  .gun .button-dot { fill: #3b4a5c; }
  .gun .led-dot { fill: #fff; fill-opacity: .14; }
  .gun .led-glow { opacity: 0; }
  .gun .mark { opacity: 0; }
  .gun .bolt { fill: var(--tf-accent); }

  .gun[data-phase="on"] .halo, .gun[data-phase="running"] .halo { opacity: .75; }
  .gun[data-phase="on"] .button-glow, .gun[data-phase="running"] .button-glow { opacity: 1; }
  .gun[data-phase="on"] .button, .gun[data-phase="running"] .button { stroke: var(--tf-accent); fill: #1b2230; }
  .gun[data-phase="on"] .button-dot, .gun[data-phase="running"] .button-dot { fill: #fff; }
  .gun[data-low="1"][data-phase="on"] .button, .gun[data-low="1"][data-phase="running"] .button { stroke: var(--tf-warm, #d98a1f); }
  .gun .led[data-lit="1"] .led-dot { fill-opacity: 1; }
  .gun .led[data-lit="1"] .led-glow { opacity: .8; }
  .gun[data-charging="1"] .mark { opacity: .95; }
  .gun[data-dim="1"] { opacity: .5; }

  .gun .plunger { transform-origin: ${595.5}px 830px; }
  .gun[data-phase="running"] { --period: .5s; }
  .gun[data-phase="running"][data-speed="2"] { --period: .38s; }
  .gun[data-phase="running"][data-speed="3"] { --period: .3s; }
  .gun[data-phase="running"] .plunger { animation: tf-plunge var(--period) ease-in-out infinite; }
  .gun[data-phase="running"] .halo { animation: tf-breathe calc(var(--period) * 6) ease-in-out infinite; }
  .gun[data-charging="1"] .mark { animation: tf-charge 2.4s ease-in-out infinite; }
  @keyframes tf-plunge { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-11px); } }
  @keyframes tf-breathe { 0%, 100% { opacity: .55; } 50% { opacity: .9; } }
  @keyframes tf-charge { 0%, 100% { opacity: .5; } 50% { opacity: 1; } }
  @media (prefers-reduced-motion: reduce) {
    .gun[data-phase="running"] .plunger, .gun[data-phase="running"] .halo, .gun[data-charging="1"] .mark { animation: none; }
    .gun[data-phase="running"] .plunger { transform: translateY(-5px); }
    .gun[data-charging="1"] .mark { opacity: .95; }
  }
`;function ri(i){let e=t=>k`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">${t}</svg>`;switch(i){case"tf:running":return e(k`<rect x="3.5" y="9" width="3.4" height="6" rx="1.7" fill="currentColor" /><rect x="10.3" y="4" width="3.4" height="16" rx="1.7" fill="currentColor" /><rect x="17.1" y="7" width="3.4" height="10" rx="1.7" fill="currentColor" />`);case"tf:on":return e(k`<circle cx="12" cy="12" r="6.5" fill="currentColor" />`);default:return e(k`<circle cx="12" cy="12" r="6" fill="none" stroke="currentColor" stroke-width="2.6" />`)}}var ji=3e4,Ki={nodevice:{heading:"No Theragun found",message:"Add the TheraFree integration in Settings, then turn the gun on once so Home Assistant can hear it.",icon:"mdi:bluetooth"},neverseen:{heading:"Waiting for your Theragun",message:"Turn the gun on. It appears here as soon as Home Assistant hears it.",icon:"mdi:bluetooth"},unavailable:{heading:"No data from TheraFree",message:"Home Assistant has no readings for this gun. Check the integration in Settings > Devices.",icon:"mdi:alert-circle-outline"}},Ye=class extends x{constructor(){super();this.controller=new xe;this.frame=0;this._tick=0}static{this.properties={_tick:{state:!0}}}static{this.styles=[ii,m`
      :host { display: block; container: tf / inline-size; }
      ha-card { display: block; overflow: hidden; }
      *, *::before, *::after { box-sizing: border-box; }
      .card {
        --tf-accent: var(--lu-info, var(--primary-color, #2b7de9));
        --tf-warm: var(--lu-warning, #d98a1f);
        --pad: var(--lu-space-4, 16px);
        display: flex; flex-direction: column; gap: var(--lu-space-4, 16px);
        padding: var(--pad); min-width: 0;
        color: var(--lu-ink, var(--primary-text-color)); font-family: var(--ha-font-family-body, Roboto, system-ui, sans-serif);
      }
      .head { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; min-width: 0; }
      h2 { margin: 0; flex: 1 1 8rem; min-width: 0; font-size: 1.125rem; line-height: 1.3; font-weight: 600; overflow-wrap: anywhere; }
      .pills { display: flex; flex-wrap: wrap; gap: 6px; }
      .pill {
        display: inline-flex; align-items: center; gap: 6px; min-height: 28px; padding: 2px 12px 2px 8px; border-radius: var(--lu-radius-pill, 999px);
        font-size: .8125rem; line-height: 1.25; font-weight: 600; white-space: nowrap; color: var(--lu-ink, var(--primary-text-color));
        background: color-mix(in srgb, var(--tone) 16%, transparent); border: 1px solid color-mix(in srgb, var(--tone) 36%, transparent);
      }
      .pill > * { flex: none; align-self: center; }
      .pill svg, .pill .icon { color: var(--tone); flex: none; width: 18px; height: 18px; --mdc-icon-size: 18px; }
      .pill[data-tone="neutral"] { --tone: var(--lu-ink-2, var(--secondary-text-color)); }
      .pill[data-tone="info"] { --tone: var(--tf-accent); }
      .pill[data-tone="live"] { --tone: var(--tf-accent); background: color-mix(in srgb, var(--tf-accent) 26%, transparent); }
      .pill[data-tone="positive"] { --tone: var(--lu-positive, #3a9a5b); }
      .pill[data-tone="warning"] { --tone: var(--tf-warm); }
      .body { display: flex; flex-direction: column; gap: var(--lu-space-4, 16px); min-width: 0; }
      .visual { display: grid; place-items: center; min-width: 0; padding: 4px 0; }
      .art { position: relative; width: min(100%, 15rem); aspect-ratio: 800 / 870; }
      .art img { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
      .art img.running { animation: tf-img var(--period, .4s) ease-in-out infinite; }
      .art[data-dim="1"] img { opacity: .5; filter: grayscale(.5); }
      @keyframes tf-img { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-1.2%); } }
      .facts { display: flex; flex-direction: column; gap: var(--lu-space-4, 16px); min-width: 0; }
      .battery { display: flex; flex-direction: column; gap: 8px; }
      .battery-line { display: flex; align-items: baseline; flex-wrap: wrap; gap: 4px 10px; }
      .big { font-size: 2.25rem; line-height: 1.1; font-weight: 600; font-variant-numeric: tabular-nums; letter-spacing: -.01em; }
      .big small { font-size: 1.125rem; font-weight: 600; margin-left: 1px; }
      .quiet { font-size: .875rem; line-height: 1.35; color: var(--lu-ink-2, var(--secondary-text-color)); overflow-wrap: anywhere; }
      .quiet .icon { display: inline-flex; vertical-align: -4px; width: 18px; height: 18px; --mdc-icon-size: 18px; }
      .bar { height: 10px; border-radius: 5px; background: var(--lu-track-off, color-mix(in srgb, var(--primary-text-color) 14%, transparent)); overflow: hidden; }
      .bar > i { display: block; height: 100%; border-radius: inherit; background: var(--tf-accent); min-width: 4px; }
      .low .bar > i { background: var(--tf-warm); }
      .low .big { color: var(--tf-warm); }
      .run { display: flex; flex-direction: column; gap: 10px; padding: 12px var(--lu-space-4, 16px); border-radius: var(--lu-radius-tile, 14px); background: var(--lu-tile, color-mix(in srgb, var(--primary-text-color) 5%, transparent)); border: 1px solid var(--lu-edge, var(--divider-color)); }
      .run-line { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 2px 12px; }
      .run b { font-size: 1.375rem; line-height: 1.2; font-weight: 600; font-variant-numeric: tabular-nums; }
      .run b small { font-size: .875rem; font-weight: 500; color: var(--lu-ink-2, var(--secondary-text-color)); margin-left: 4px; }
      .meter { display: flex; flex-direction: column; gap: 6px; }
      .rows { margin: 0; display: flex; flex-direction: column; }
      .row { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 0 12px; min-height: 44px; padding: 10px 0; border-top: 1px solid var(--lu-edge, var(--divider-color)); }
      .row dt { font-size: .9375rem; color: var(--lu-ink-2, var(--secondary-text-color)); }
      .row dd { margin: 0; font-size: 1rem; font-weight: 600; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
      .row dd.none { font-weight: 400; color: var(--lu-ink-3, var(--secondary-text-color)); }
      .week { container: wk / inline-size; display: flex; flex-direction: column; gap: 8px; padding-top: 12px; margin-top: -6px; border-top: 1px solid var(--lu-edge, var(--divider-color)); }
      .week h3 { margin: 0; font-size: .9375rem; font-weight: 500; color: var(--lu-ink-2, var(--secondary-text-color)); }
      .days { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 6px; align-items: end; }
      .day { display: flex; flex-direction: column; align-items: center; gap: 4px; min-width: 0; }
      .day .well { width: 100%; max-width: 40px; height: 56px; display: flex; align-items: flex-end; justify-content: center; }
      .day .well i { display: block; width: 100%; border-radius: 6px; background: color-mix(in srgb, var(--tf-accent) 45%, transparent); min-height: 3px; }
      .day.today .well i { background: var(--tf-accent); }
      .day.zero .well i { background: var(--lu-track-off, color-mix(in srgb, var(--primary-text-color) 14%, transparent)); }
      .day .short { display: none; }
      @container wk (max-width: 15em) { .day .long { display: none; } .day .short { display: inline; } }
      .day span { font-size: .75rem; line-height: 1.2; color: var(--lu-ink-2, var(--secondary-text-color)); }
      .day.today span { color: var(--lu-ink, var(--primary-text-color)); font-weight: 600; }
      therafree-lu-state { display: block; }
      @container tf (min-width: 560px) {
        .card { --pad: 20px; gap: 20px; }
        .body { flex-direction: row; align-items: center; gap: 28px; }
        .visual { flex: 0 0 min(42%, 17rem); }
        .art { width: 100%; }
        .facts { flex: 1 1 0; }
      }
      @media (prefers-reduced-motion: reduce) { .art img.running { animation: none; } }
    `]}static getStubConfig(t){return{type:Ue}}static getConfigElement(){return document.createElement("therafree-card-editor")}setConfig(t){this.controller.setConfig(E(t))}set hass(t){this.controller.setHass(t)}getCardSize(){return 6}getGridOptions(){return{columns:12,rows:6,min_columns:6,min_rows:4}}connectedCallback(){super.connectedCallback(),this.stop=this.controller.subscribe(()=>{this.frame||(this.frame=requestAnimationFrame(()=>{this.frame=0,this.requestUpdate()}))}),this.observer=new IntersectionObserver(t=>this.setVisible(t.at(-1)?.isIntersecting??!1)),this.observer.observe(this)}disconnectedCallback(){super.disconnectedCallback(),this.observer?.disconnect(),this.stop?.(),cancelAnimationFrame(this.frame),this.frame=0,this.setVisible(!1)}setVisible(t){this.controller.setActive(t&&this.isConnected),clearInterval(this.timer),this.timer=void 0,t&&this.isConnected&&(this.timer=setInterval(()=>this._tick++,ji))}render(){let t=this.controller,r=t.view,s=t.loading?u`<therafree-lu-state kind="loading" variant="text" count="3" heading="Loading your Theragun"></therafree-lu-state>`:r.kind==="ready"?this.facts(r):this.empty(r);return u`<ha-card><therafree-lu-root mode="card"><div class="card ${r.low?"low":""}">
      <div class="head"><h2>${r.title}</h2>${r.pills.length?u`<div class="pills">${r.pills.map(n=>this.pill(n))}</div>`:d}</div>
      <div class="body"><div class="visual">${this.art(r)}</div>${s}</div>
    </div></therafree-lu-root></ha-card>`}pill(t){return u`<span class="pill" data-tone=${t.tone}>${t.icon.startsWith("tf:")?ri(t.icon):y(t.icon)}${t.label}</span>`}art(t){let{config:r}=this.controller,s=t.kind!=="ready",n=t.speed===3?".3s":t.speed===2?".38s":".5s";return r.image?u`<div class="art" data-dim=${s?"1":"0"} style="--period:${n}"><img class=${t.phase==="running"?"running":""} src=${r.image} alt="" style="object-fit:${r.image_fit??"contain"}" /></div>`:u`<div class="art">${ti({phase:t.phase,speed:t.speed,charging:t.charging,low:t.low,dim:s})}</div>`}empty(t){let r=Ki[t.kind];return u`<div class="facts"><therafree-lu-state kind="empty" compact heading=${r.heading} message=${r.message} icon=${r.icon}></therafree-lu-state></div>`}facts(t){let r=Date.now(),s=this.controller,n=s.config.show_history!==!1;return u`<div class="facts">
      ${this.battery(t,r)}
      ${t.phase==="running"?this.running(t):d}
      <dl class="rows">
        ${this.row("Today",t.usedToday===void 0?void 0:ye(t.usedToday))}
        ${this.row("Last session",t.lastSession===void 0?void 0:Ve(t.lastSession))}
        ${this.row("Last used",t.lastUsed===void 0?void 0:Fe(t.lastUsed,r))}
      </dl>
      ${n?this.week(s.history,s.historyError,r):d}
    </div>`}row(t,r){return u`<div class="row"><dt>${t}</dt><dd class=${r===void 0?"none":""}>${r??"No data yet"}</dd></div>`}battery(t,r){if(t.battery===void 0)return u`<div class="battery"><div class="quiet">Battery not reported yet</div></div>`;let s=t.phase==="off"&&t.lastSeen!==void 0;return u`<div class="battery">
      <div class="battery-line"><span class="big">${t.battery}<small>%</small></span>
        ${t.charging?d:s?u`<span class="quiet">As of ${Fe(t.lastSeen,r)}</span>`:d}</div>
      <div class="bar" role="meter" aria-label="Battery" aria-valuemin="0" aria-valuemax="100" aria-valuenow=${t.battery}><i style="width:${t.battery}%"></i></div>
    </div>`}running(t){return u`<div class="run">
      <div class="run-line"><span class="quiet">Percussions</span><b>${t.percussions===void 0?"Not reported":u`${Kt(t.percussions)}<small>per min</small>`}</b></div>
      ${t.pressure===void 0?d:u`<div class="meter"><span class="quiet">Pressure</span><div class="bar" role="meter" aria-label="Pressure" aria-valuemin="0" aria-valuemax="100" aria-valuenow=${Math.round(t.pressure*100)}><i style="width:${Math.round(t.pressure*100)}%"></i></div></div>`}
    </div>`}week(t,r,s){if(!t)return u`<div class="week"><h3>Last 7 days</h3>${r?u`<div class="quiet">History is not available right now.</div>`:u`<therafree-lu-state kind="loading" variant="text" count="1" heading="Loading history"></therafree-lu-state>`}</div>`;let n=Math.max(1,...t.map(l=>l.minutes)),o=new Date(s).setHours(0,0,0,0);return u`<div class="week"><h3>Last 7 days</h3><div class="days" role="list">
      ${t.map(l=>{let a=new Date(l.day),c=a.toLocaleDateString(void 0,{weekday:"short"}),p=Math.max(0,Math.round(l.minutes/n*56));return u`<div class="day ${l.day===o?"today":""} ${l.minutes<.5?"zero":""}" role="listitem" aria-label="${a.toLocaleDateString(void 0,{weekday:"long"})}: ${l.minutes<.5?"not used":ye(Math.round(l.minutes))}">
          <div class="well" title="${c}: ${l.minutes<.5?"not used":ye(Math.round(l.minutes))}"><i style="height:${l.minutes<.5?3:Math.max(5,p)}px"></i></div><span class="long" aria-hidden="true">${c}</span><span class="short" aria-hidden="true">${a.toLocaleDateString(void 0,{weekday:"narrow"})}</span></div>`})}
    </div></div>`}};customElements.get("therafree-card")||customElements.define("therafree-card",Ye);function qe(i,e,t){let r=Math.min(1,t/Math.max(i,e));return{width:Math.max(1,Math.round(i*r)),height:Math.max(1,Math.round(e*r))}}function si(i,e,t,r=8){let s=e,n=t,o=-1,l=-1;for(let a=0;a<t;a++)for(let c=0;c<e;c++)i[(a*e+c)*4+3]>r&&(c<s&&(s=c),c>o&&(o=c),a<n&&(n=a),a>l&&(l=a));return o<0?{x:0,y:0,width:e,height:t}:{x:s,y:n,width:o-s+1,height:l-n+1}}function ni(i){let e=i.indexOf(","),t=e<0?i:i.slice(e+1),r=t.endsWith("==")?2:t.endsWith("=")?1:0;return Math.floor(t.length*3/4)-r}function oi(i){let e=[];for(let t=i;t>=160;t=Math.floor(t*.8))e.push(t);return e}var U=class extends Error{};async function Zi(i){try{return await createImageBitmap(i)}catch{throw new U("That file is not a picture the browser can open.")}}async function li(i){let e=await Zi(i);try{let t=qe(e.width,e.height,640),r=document.createElement("canvas");r.width=t.width,r.height=t.height;let s=r.getContext("2d",{willReadFrequently:!0});if(!s)throw new U("This browser cannot draw pictures.");s.drawImage(e,0,0,t.width,t.height);let n=si(s.getImageData(0,0,t.width,t.height).data,t.width,t.height),o=e.width/t.width;for(let l of oi(640)){let a=qe(n.width*o,n.height*o,l),c=document.createElement("canvas");c.width=a.width,c.height=a.height;let p=c.getContext("2d");if(!p)break;p.drawImage(e,n.x*o,n.y*o,n.width*o,n.height*o,0,0,a.width,a.height);for(let[h,b]of[["image/webp",.9],["image/webp",.75],["image/png",void 0]]){let g=c.toDataURL(h,b);if(g.startsWith(`data:${h}`)&&ni(g)<=262144)return g}}throw new U("That picture is too detailed to store. Try a smaller one.")}finally{e.close()}}var We=class extends x{constructor(){super();this.listing=!1;this._config=E(void 0),this._devices=void 0,this._error="",this._busy=!1}static{this.properties={_config:{state:!0},_devices:{state:!0},_error:{state:!0},_busy:{state:!0}}}static{this.styles=m`
    :host { display: block; }
    *, *::before, *::after { box-sizing: border-box; }
    .form { display: flex; flex-direction: column; gap: 16px; padding: 4px 0 8px; color: var(--lu-ink, var(--primary-text-color)); font-family: var(--ha-font-family-body, Roboto, system-ui, sans-serif); }
    label.text, .group { display: flex; flex-direction: column; gap: 6px; font-size: .875rem; font-weight: 600; }
    small { font-weight: 400; color: var(--lu-ink-2, var(--secondary-text-color)); font-size: .8125rem; line-height: 1.4; }
    .field { min-height: 48px; border-radius: var(--lu-radius-control, 12px); border: 1px solid var(--lu-edge, var(--divider-color)); background: var(--lu-tile, var(--card-background-color)); color: inherit; font: inherit; font-size: 1rem; font-weight: 400; padding: 0 12px; min-width: 0; width: 100%; }
    .buttons { display: flex; flex-wrap: wrap; gap: 8px; }
    button.btn { min-height: 48px; padding: 0 16px; display: inline-flex; align-items: center; gap: 8px; border-radius: var(--lu-radius-control, 12px); border: 1px solid var(--lu-edge, var(--divider-color)); background: var(--lu-tile, transparent); color: inherit; font: inherit; font-size: .9375rem; font-weight: 600; cursor: pointer; }
    button.btn:disabled { opacity: .5; cursor: default; }
    button.btn .icon, button.btn ha-icon { width: 20px; height: 20px; --mdc-icon-size: 20px; }
    .seg { display: flex; gap: 4px; padding: 4px; border: 1px solid var(--lu-edge, var(--divider-color)); border-radius: 999px; }
    .seg button { flex: 1 1 0; min-height: 44px; border: 0; border-radius: 999px; background: transparent; color: var(--lu-ink-2, var(--secondary-text-color)); font: inherit; font-weight: 600; cursor: pointer; }
    .seg button[aria-checked="true"] { background: var(--lu-glass-raised, color-mix(in srgb, var(--primary-color) 18%, transparent)); color: var(--lu-ink, var(--primary-text-color)); box-shadow: inset 0 0 0 1px var(--primary-color); }
    .preview { display: flex; align-items: center; gap: 12px; }
    .preview .frame { width: 96px; aspect-ratio: 800 / 870; border: 1px solid var(--lu-edge, var(--divider-color)); border-radius: var(--lu-radius-tile, 12px); overflow: hidden; flex: none; background: var(--lu-tile, transparent); }
    .preview img { width: 100%; height: 100%; display: block; }
    .switchrow { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 48px; }
    .switchrow span { display: flex; flex-direction: column; gap: 2px; font-size: .9375rem; font-weight: 600; min-width: 0; }
    .switch { flex: none; position: relative; width: 52px; height: 32px; border-radius: 16px; border: 0; padding: 0; background: var(--lu-track-off, color-mix(in srgb, var(--primary-text-color) 24%, transparent)); cursor: pointer; }
    .switch::before { content: ""; position: absolute; inset: -8px -4px; }
    .switch::after { content: ""; position: absolute; top: 4px; left: 4px; width: 24px; height: 24px; border-radius: 50%; background: var(--text-primary-color, #fff); transition: transform 160ms ease; }
    .switch[aria-checked="true"] { background: var(--primary-color); }
    .switch[aria-checked="true"]::after { transform: translateX(20px); }
    .error { color: var(--error-color, #db4437); font-size: .875rem; font-weight: 500; }
    @media (prefers-reduced-motion: reduce) { .switch::after { transition: none; } }
  `}setConfig(t){this._config=E(t)}set hass(t){this.hassRef=t,!this._devices&&!this.listing&&this.load(t)}async load(t){this.listing=!0;try{this._devices=await t.callWS({type:ve})}catch{this._devices=Ge(t)}finally{this.listing=!1}}change(t){this._config=E({...this._config,...t}),this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:this._config},bubbles:!0,composed:!0}))}async pick(t){let r=t.target,s=r.files?.[0];if(r.value="",!!s){this._busy=!0,this._error="";try{this.change({image:await li(s),image_fit:this._config.image_fit??"contain"})}catch(n){this._error=n instanceof U?n.message:"The picture could not be imported."}finally{this._busy=!1}}}render(){let t=this._config,r=this._devices??[],s=r.find(n=>n.entry_id===t.device||n.title===t.device)?.entry_id??t.device??"";return u`<therafree-lu-root mode="card"><div class="form">
      <label class="text">Gun
        <select class="field" .value=${s} @change=${n=>this.change({device:n.target.value})}>
          <option value="">${r.length>1?"First gun":r[0]?.title??"First gun"}</option>
          ${r.map(n=>u`<option value=${n.entry_id} ?selected=${n.entry_id===s}>${n.title}</option>`)}
          ${t.device&&!r.some(n=>n.entry_id===s)?u`<option value=${t.device} selected>${t.device}</option>`:d}
        </select>
        ${r.length===0&&this._devices?u`<small>No Theragun found. Add the TheraFree integration first.</small>`:d}
      </label>
      <div class="group">Picture
        ${t.image?u`<div class="preview"><div class="frame"><img alt="" src=${t.image} style="object-fit:${t.image_fit??"contain"}" /></div><small>Your picture replaces the drawn gun.</small></div>`:u`<small>Optional. Without one the card draws the gun.</small>`}
        <div class="buttons">
          <button class="btn" type="button" ?disabled=${this._busy} @click=${()=>this.renderRoot.querySelector("input[type=file]")?.click()}>${y("mdi:upload")}${this._busy?"Importing\u2026":t.image?"Replace picture":"Import picture"}</button>
          ${t.image?u`<button class="btn" type="button" @click=${()=>this.change({image:""})}>${y("mdi:delete-outline")}Remove</button>`:d}
        </div>
        <input type="file" accept="image/*" hidden @change=${n=>void this.pick(n)} />
        ${this._error?u`<div class="error" role="alert">${this._error}</div>`:d}
      </div>
      ${t.image?u`<div class="group">Picture size
            <div class="seg" role="radiogroup" aria-label="Picture size">
              ${["contain","cover"].map(n=>u`<button type="button" role="radio" aria-checked=${(t.image_fit??"contain")===n?"true":"false"} @click=${()=>this.change({image_fit:n})}>${n==="contain"?"Fit":"Fill"}</button>`)}
            </div>
            <small>Fit shows the whole picture. Fill crops it to cover the frame.</small>
          </div>`:d}
      <div class="switchrow"><span>Last 7 days<small>A bar for each day the gun ran.</small></span>
        <button class="switch" type="button" role="switch" aria-label="Show last 7 days" aria-checked=${t.show_history!==!1?"true":"false"} @click=${()=>this.change({show_history:t.show_history===!1})}></button>
      </div>
    </div></therafree-lu-root>`}};customElements.get("therafree-card-editor")||customElements.define("therafree-card-editor",We);Se("therafree",[A,S]);var $e=window;$e.customCards=$e.customCards??[];$e.customCards.some(i=>i.type==="therafree-card")||$e.customCards.push({type:"therafree-card",name:"TheraFree",description:"Battery, speed and usage of a Theragun, live while it runs.",preview:!1});

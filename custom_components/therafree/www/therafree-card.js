var q="0.1.1";var Ui=/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;function ce(i,e){return`${i}-lu-${e}`}function ft(i){if(typeof i!="string"||!Ui.test(i))throw new Error(`lucent-ha: prefix "${String(i)}" must be lowercase letters, digits and dashes, starting with a letter (for example "kestrel").`);if(i==="ha"||i.startsWith("ha-"))throw new Error(`lucent-ha: prefix "${i}" would put tags in Home Assistant's own ha-* namespace. Use your app's name.`);if(i==="lu")throw new Error(`lucent-ha: prefix "lu" is confusing next to the bare lu-* tags that iLedClock owns. Use your app's name.`)}function gt(i,e){let t=`-lu-${e}`;return i.endsWith(t)?i.slice(0,-t.length):""}function Vi(i){let e=[],t=new Set,r=s=>{if(!t.has(s)){t.add(s);for(let n of s.luDeps)r(n);e.push(s)}};for(let s of i)r(s);return e}function Oe(i,e){ft(i);let t={};for(let r of Vi(e)){let s=r.luName;if(!s)throw new Error("lucent-ha: an element class has no luName.");let n=ce(i,s);t[s]=n;let o=customElements.get(n);if(o){let a=o.luVersion;a!==void 0&&a!==q&&console.warn(`lucent-ha: <${n}> is already defined by lucent-ha ${a}; this bundle has ${q}. Two versions of one prefix share elements: give each app its own prefix.`);continue}let l=class extends r{};l.luRegisteredPrefix=i,customElements.define(n,l)}return{prefix:i,version:q,tags:t,tag(r){let s=t[r];if(!s)throw new Error(`lucent-ha: no "${r}" element was registered for prefix "${i}".`);return s}}}var ue=globalThis,he=ue.ShadowRoot&&(ue.ShadyCSS===void 0||ue.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Ue=Symbol(),vt=new WeakMap,ee=class{constructor(e,t,r){if(this._$cssResult$=!0,r!==Ue)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(he&&e===void 0){let r=t!==void 0&&t.length===1;r&&(e=vt.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),r&&vt.set(t,e))}return e}toString(){return this.cssText}},bt=i=>new ee(typeof i=="string"?i:i+"",void 0,Ue),m=(i,...e)=>{let t=i.length===1?i[0]:e.reduce((r,s,n)=>r+(o=>{if(o._$cssResult$===!0)return o.cssText;if(typeof o=="number")return o;throw Error("Value passed to 'css' function must be a 'css' function result: "+o+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+i[n+1],i[0]);return new ee(t,i,Ue)},xt=(i,e)=>{if(he)i.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of e){let r=document.createElement("style"),s=ue.litNonce;s!==void 0&&r.setAttribute("nonce",s),r.textContent=t.cssText,i.appendChild(r)}},Ve=he?i=>i:i=>i instanceof CSSStyleSheet?(e=>{let t="";for(let r of e.cssRules)t+=r.cssText;return bt(t)})(i):i;var{is:Fi,defineProperty:zi,getOwnPropertyDescriptor:Bi,getOwnPropertyNames:Gi,getOwnPropertySymbols:qi,getPrototypeOf:Yi}=Object,pe=globalThis,yt=pe.trustedTypes,Wi=yt?yt.emptyScript:"",ji=pe.reactiveElementPolyfillSupport,te=(i,e)=>i,Fe={toAttribute(i,e){switch(e){case Boolean:i=i?Wi:null;break;case Object:case Array:i=i==null?i:JSON.stringify(i)}return i},fromAttribute(i,e){let t=i;switch(e){case Boolean:t=i!==null;break;case Number:t=i===null?null:Number(i);break;case Object:case Array:try{t=JSON.parse(i)}catch{t=null}}return t}},_t=(i,e)=>!Fi(i,e),wt={attribute:!0,type:String,converter:Fe,reflect:!1,useDefault:!1,hasChanged:_t};Symbol.metadata??=Symbol("metadata"),pe.litPropertyMetadata??=new WeakMap;var S=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=wt){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let r=Symbol(),s=this.getPropertyDescriptor(e,r,t);s!==void 0&&zi(this.prototype,e,s)}}static getPropertyDescriptor(e,t,r){let{get:s,set:n}=Bi(this.prototype,e)??{get(){return this[t]},set(o){this[t]=o}};return{get:s,set(o){let l=s?.call(this);n?.call(this,o),this.requestUpdate(e,l,r)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??wt}static _$Ei(){if(this.hasOwnProperty(te("elementProperties")))return;let e=Yi(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(te("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(te("properties"))){let t=this.properties,r=[...Gi(t),...qi(t)];for(let s of r)this.createProperty(s,t[s])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[r,s]of t)this.elementProperties.set(r,s)}this._$Eh=new Map;for(let[t,r]of this.elementProperties){let s=this._$Eu(t,r);s!==void 0&&this._$Eh.set(s,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let r=new Set(e.flat(1/0).reverse());for(let s of r)t.unshift(Ve(s))}else e!==void 0&&t.push(Ve(e));return t}static _$Eu(e,t){let r=t.attribute;return r===!1?void 0:typeof r=="string"?r:typeof e=="string"?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let r of t.keys())this.hasOwnProperty(r)&&(e.set(r,this[r]),delete this[r]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return xt(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,r){this._$AK(e,r)}_$ET(e,t){let r=this.constructor.elementProperties.get(e),s=this.constructor._$Eu(e,r);if(s!==void 0&&r.reflect===!0){let n=(r.converter?.toAttribute!==void 0?r.converter:Fe).toAttribute(t,r.type);this._$Em=e,n==null?this.removeAttribute(s):this.setAttribute(s,n),this._$Em=null}}_$AK(e,t){let r=this.constructor,s=r._$Eh.get(e);if(s!==void 0&&this._$Em!==s){let n=r.getPropertyOptions(s),o=typeof n.converter=="function"?{fromAttribute:n.converter}:n.converter?.fromAttribute!==void 0?n.converter:Fe;this._$Em=s;let l=o.fromAttribute(t,n.type);this[s]=l??this._$Ej?.get(s)??l,this._$Em=null}}requestUpdate(e,t,r,s=!1,n){if(e!==void 0){let o=this.constructor;if(s===!1&&(n=this[e]),r??=o.getPropertyOptions(e),!((r.hasChanged??_t)(n,t)||r.useDefault&&r.reflect&&n===this._$Ej?.get(e)&&!this.hasAttribute(o._$Eu(e,r))))return;this.C(e,t,r)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(e,t,{useDefault:r,reflect:s,wrapped:n},o){r&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,o??t??this[e]),n!==!0||o!==void 0)||(this._$AL.has(e)||(this.hasUpdated||r||(t=void 0),this._$AL.set(e,t)),s===!0&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,n]of this._$Ep)this[s]=n;this._$Ep=void 0}let r=this.constructor.elementProperties;if(r.size>0)for(let[s,n]of r){let{wrapped:o}=n,l=this[s];o!==!0||this._$AL.has(s)||l===void 0||this.C(s,void 0,n,l)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(r=>r.hostUpdate?.()),this.update(t)):this._$EM()}catch(r){throw e=!1,this._$EM(),r}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(e){}firstUpdated(e){}};S.elementStyles=[],S.shadowRootOptions={mode:"open"},S[te("elementProperties")]=new Map,S[te("finalized")]=new Map,ji?.({ReactiveElement:S}),(pe.reactiveElementVersions??=[]).push("2.1.2");var Be=globalThis,$t=i=>i,me=Be.trustedTypes,kt=me?me.createPolicy("lit-html",{createHTML:i=>i}):void 0,Ge="$lit$",E=`lit$${Math.random().toFixed(9).slice(2)}$`,qe="?"+E,Ki=`<${qe}>`,N=document,re=()=>N.createComment(""),se=i=>i===null||typeof i!="object"&&typeof i!="function",Ye=Array.isArray,Mt=i=>Ye(i)||typeof i?.[Symbol.iterator]=="function",ze=`[ 	
\f\r]`,ie=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,At=/-->/g,St=/>/g,D=RegExp(`>|${ze}(?:([^\\s"'>=/]+)(${ze}*=${ze}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Et=/'/g,Tt=/"/g,Lt=/^(?:script|style|textarea|title)$/i,We=i=>(e,...t)=>({_$litType$:i,strings:e,values:t}),u=We(1),T=We(2),Pt=We(3),_=Symbol.for("lit-noChange"),c=Symbol.for("lit-nothing"),Ct=new WeakMap,H=N.createTreeWalker(N,129);function Rt(i,e){if(!Ye(i)||!i.hasOwnProperty("raw"))throw Error("invalid template strings array");return kt!==void 0?kt.createHTML(e):e}var It=(i,e)=>{let t=i.length-1,r=[],s,n=e===2?"<svg>":e===3?"<math>":"",o=ie;for(let l=0;l<t;l++){let a=i[l],d,h,p=-1,b=0;for(;b<a.length&&(o.lastIndex=b,h=o.exec(a),h!==null);)b=o.lastIndex,o===ie?h[1]==="!--"?o=At:h[1]!==void 0?o=St:h[2]!==void 0?(Lt.test(h[2])&&(s=RegExp("</"+h[2],"g")),o=D):h[3]!==void 0&&(o=D):o===D?h[0]===">"?(o=s??ie,p=-1):h[1]===void 0?p=-2:(p=o.lastIndex-h[2].length,d=h[1],o=h[3]===void 0?D:h[3]==='"'?Tt:Et):o===Tt||o===Et?o=D:o===At||o===St?o=ie:(o=D,s=void 0);let x=o===D&&i[l+1].startsWith("/>")?" ":"";n+=o===ie?a+Ki:p>=0?(r.push(d),a.slice(0,p)+Ge+a.slice(p)+E+x):a+E+(p===-2?l:x)}return[Rt(i,n+(i[t]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),r]},ne=class i{constructor({strings:e,_$litType$:t},r){let s;this.parts=[];let n=0,o=0,l=e.length-1,a=this.parts,[d,h]=It(e,t);if(this.el=i.createElement(d,r),H.currentNode=this.el.content,t===2||t===3){let p=this.el.content.firstChild;p.replaceWith(...p.childNodes)}for(;(s=H.nextNode())!==null&&a.length<l;){if(s.nodeType===1){if(s.hasAttributes())for(let p of s.getAttributeNames())if(p.endsWith(Ge)){let b=h[o++],x=s.getAttribute(p).split(E),$=/([.?@])?(.*)/.exec(b);a.push({type:1,index:n,name:$[2],strings:x,ctor:$[1]==="."?ge:$[1]==="?"?ve:$[1]==="@"?be:U}),s.removeAttribute(p)}else p.startsWith(E)&&(a.push({type:6,index:n}),s.removeAttribute(p));if(Lt.test(s.tagName)){let p=s.textContent.split(E),b=p.length-1;if(b>0){s.textContent=me?me.emptyScript:"";for(let x=0;x<b;x++)s.append(p[x],re()),H.nextNode(),a.push({type:2,index:++n});s.append(p[b],re())}}}else if(s.nodeType===8)if(s.data===qe)a.push({type:2,index:n});else{let p=-1;for(;(p=s.data.indexOf(E,p+1))!==-1;)a.push({type:7,index:n}),p+=E.length-1}n++}}static createElement(e,t){let r=N.createElement("template");return r.innerHTML=e,r}};function O(i,e,t=i,r){if(e===_)return e;let s=r!==void 0?t._$Co?.[r]:t._$Cl,n=se(e)?void 0:e._$litDirective$;return s?.constructor!==n&&(s?._$AO?.(!1),n===void 0?s=void 0:(s=new n(i),s._$AT(i,t,r)),r!==void 0?(t._$Co??=[])[r]=s:t._$Cl=s),s!==void 0&&(e=O(i,s._$AS(i,e.values),s,r)),e}var fe=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:r}=this._$AD,s=(e?.creationScope??N).importNode(t,!0);H.currentNode=s;let n=H.nextNode(),o=0,l=0,a=r[0];for(;a!==void 0;){if(o===a.index){let d;a.type===2?d=new Y(n,n.nextSibling,this,e):a.type===1?d=new a.ctor(n,a.name,a.strings,this,e):a.type===6&&(d=new xe(n,this,e)),this._$AV.push(d),a=r[++l]}o!==a?.index&&(n=H.nextNode(),o++)}return H.currentNode=N,s}p(e){let t=0;for(let r of this._$AV)r!==void 0&&(r.strings!==void 0?(r._$AI(e,r,t),t+=r.strings.length-2):r._$AI(e[t])),t++}},Y=class i{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,r,s){this.type=2,this._$AH=c,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=r,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=O(this,e,t),se(e)?e===c||e==null||e===""?(this._$AH!==c&&this._$AR(),this._$AH=c):e!==this._$AH&&e!==_&&this._(e):e._$litType$!==void 0?this.$(e):e.nodeType!==void 0?this.T(e):Mt(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==c&&se(this._$AH)?this._$AA.nextSibling.data=e:this.T(N.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:r}=e,s=typeof r=="number"?this._$AC(e):(r.el===void 0&&(r.el=ne.createElement(Rt(r.h,r.h[0]),this.options)),r);if(this._$AH?._$AD===s)this._$AH.p(t);else{let n=new fe(s,this),o=n.u(this.options);n.p(t),this.T(o),this._$AH=n}}_$AC(e){let t=Ct.get(e.strings);return t===void 0&&Ct.set(e.strings,t=new ne(e)),t}k(e){Ye(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,r,s=0;for(let n of e)s===t.length?t.push(r=new i(this.O(re()),this.O(re()),this,this.options)):r=t[s],r._$AI(n),s++;s<t.length&&(this._$AR(r&&r._$AB.nextSibling,s),t.length=s)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let r=$t(e).nextSibling;$t(e).remove(),e=r}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},U=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,r,s,n){this.type=1,this._$AH=c,this._$AN=void 0,this.element=e,this.name=t,this._$AM=s,this.options=n,r.length>2||r[0]!==""||r[1]!==""?(this._$AH=Array(r.length-1).fill(new String),this.strings=r):this._$AH=c}_$AI(e,t=this,r,s){let n=this.strings,o=!1;if(n===void 0)e=O(this,e,t,0),o=!se(e)||e!==this._$AH&&e!==_,o&&(this._$AH=e);else{let l=e,a,d;for(e=n[0],a=0;a<n.length-1;a++)d=O(this,l[r+a],t,a),d===_&&(d=this._$AH[a]),o||=!se(d)||d!==this._$AH[a],d===c?e=c:e!==c&&(e+=(d??"")+n[a+1]),this._$AH[a]=d}o&&!s&&this.j(e)}j(e){e===c?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}},ge=class extends U{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===c?void 0:e}},ve=class extends U{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==c)}},be=class extends U{constructor(e,t,r,s,n){super(e,t,r,s,n),this.type=5}_$AI(e,t=this){if((e=O(this,e,t,0)??c)===_)return;let r=this._$AH,s=e===c&&r!==c||e.capture!==r.capture||e.once!==r.once||e.passive!==r.passive,n=e!==c&&(r===c||s);s&&this.element.removeEventListener(this.name,this,r),n&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},xe=class{constructor(e,t,r){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=r}get _$AU(){return this._$AM._$AU}_$AI(e){O(this,e)}},Dt={M:Ge,P:E,A:qe,C:1,L:It,R:fe,D:Mt,V:O,I:Y,H:U,N:ve,U:be,B:ge,F:xe},Xi=Be.litHtmlPolyfillSupport;Xi?.(ne,Y),(Be.litHtmlVersions??=[]).push("3.3.3");var Ht=(i,e,t)=>{let r=t?.renderBefore??e,s=r._$litPart$;if(s===void 0){let n=t?.renderBefore??null;r._$litPart$=s=new Y(e.insertBefore(re(),n),n,void 0,t??{})}return s._$AI(i),s};var je=globalThis,y=class extends S{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=Ht(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return _}};y._$litElement$=!0,y.finalized=!0,je.litElementHydrateSupport?.({LitElement:y});var Zi=je.litElementPolyfillSupport;Zi?.({LitElement:y});(je.litElementVersions??=[]).push("4.2.2");var Qi=m`
  button:focus-visible, a:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible, summary:focus-visible, [tabindex]:focus-visible, [role="radio"]:focus-visible, [role="tab"]:focus-visible, [role="option"]:focus-visible { outline: none; box-shadow: var(--lu-focus-ring) !important; }
  @media (forced-colors: active) {
    button:focus-visible, a:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible, summary:focus-visible, [tabindex]:focus-visible, [role="radio"]:focus-visible, [role="tab"]:focus-visible, [role="option"]:focus-visible { outline: 2px solid CanvasText; }
  }
`,w=m`
  *, *::before, *::after { box-sizing: border-box; }
  button, input, select, textarea { font: inherit; }
  button { color: inherit; }
  a { color: var(--lu-accent); }
  ${Qi}
  button, a, input, select, textarea, summary, [tabindex] { scroll-margin-top: calc(var(--lu-top-chrome, 0px) + var(--lu-focus-scroll-clearance, 12px)); scroll-margin-bottom: calc(var(--lu-bottom-bar, 0px) + var(--lu-focus-scroll-clearance, 12px)); }
  .muted { color: var(--lu-ink-2); }
  .caption { color: var(--lu-ink-3); font-size: var(--lu-type-caption); }
  .icon { display: inline-block; flex: none; width: var(--lu-icon, 24px); height: var(--lu-icon, 24px); --mdc-icon-size: var(--lu-icon, 24px); fill: currentColor; }
  .sr-only { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
`,W=m`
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
`,ss=m`
  .sheet { background: var(--lu-card); border: 1px solid var(--lu-edge); border-radius: var(--lu-radius-card); box-shadow: var(--lu-highlight-rest), var(--lu-shadow-rest); }
  .tile { background: var(--lu-tile); border: 1px solid var(--lu-edge); border-radius: var(--lu-radius-tile); }
  .raised { background: var(--lu-glass-raised); border-color: var(--lu-edge-raised); box-shadow: var(--lu-highlight-raised), var(--lu-shadow-raised); }
  .status-dot { width: 8px; height: 8px; flex: none; border-radius: 50%; background: var(--lu-ink-3); }
  .status-dot.ok { background: var(--lu-positive); }
  .status-dot.warn { background: var(--lu-warning); }
  .status-dot.danger { background: var(--lu-danger); }
`;var Ot=Symbol.for(""),Ji=i=>{if(i?.r===Ot)return i?._$litStatic$},Ut=i=>({_$litStatic$:i,r:Ot});var Nt=new Map,Ke=i=>(e,...t)=>{let r=t.length,s,n,o=[],l=[],a,d=0,h=!1;for(;d<r;){for(a=e[d];d<r&&(n=t[d],(s=Ji(n))!==void 0);)a+=s+e[++d],h=!0;d!==r&&l.push(n),o.push(a),d++}if(d===r&&o.push(e[r]),h){let p=o.join("$$lit$$");(e=Nt.get(p))===void 0&&(o.raw=o,Nt.set(p,e=o)),t=l}return i(e,...t)},f=Ke(u),as=Ke(T),ls=Ke(Pt);function Vt(i,e,t,r={}){return i.dispatchEvent(new CustomEvent(e,{bubbles:!0,composed:!0,...r,detail:t}))}var g=class extends y{get luPrefix(){let e=this.constructor;return e.luRegisteredPrefix||gt(this.localName,e.luName)}luTag(e){return Ut(ce(this.luPrefix,e))}emit(e,t,r){return Vt(this,e,t,r)}};g.luName="";g.luDeps=[];g.luRegisteredPrefix="";g.luVersion=q;function er(i){return/^[Mm][\s\d.,-]/.test(i)}function v(i,e="icon"){return i?er(i)?u`<svg class=${e} viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d=${i}></path></svg>`:u`<ha-icon class=${e} .icon=${i} aria-hidden="true"></ha-icon>`:c}var tr=m`
  .pill.secondary:not(:disabled, [aria-disabled="true"]) { background-color: var(--lu-reading); box-shadow: var(--lu-highlight-rest), inset 0 0 0 999px var(--lu-glass-raised); }
  .pill.danger:not(:disabled, [aria-disabled="true"]) { color: var(--lu-ink); background-color: var(--lu-reading); border-color: color-mix(in srgb, var(--lu-danger) 55%, var(--lu-edge)); box-shadow: var(--lu-highlight-rest), inset 0 0 0 999px color-mix(in srgb, var(--lu-danger) 18%, var(--lu-glass-raised)); }
  .pill.danger:not(:disabled, [aria-disabled="true"]) .icon { color: color-mix(in srgb, var(--lu-danger) 70%, var(--lu-ink)); }
  @media (hover: hover) and (pointer: fine) {
    .pill.secondary:hover:not(:disabled, [aria-disabled="true"]) { background-color: var(--lu-reading); box-shadow: var(--lu-highlight-rest), inset 0 0 0 999px var(--lu-material-hover-wash), inset 0 0 0 999px var(--lu-glass-raised); }
  }
`,k=class extends g{constructor(){super(),this.internals=this.attachInternals(),this.kind="secondary",this.icon="",this.iconOnly=!1,this.label="",this.loading=!1,this.disabled=!1,this.href="",this.target="",this.type="button"}get blocked(){return this.disabled||this.loading}click(){this.blocked||this.renderRoot.querySelector(".button")?.click()}onClick(e){if(this.blocked){e.preventDefault(),e.stopImmediatePropagation();return}if(this.href)return;let t=this.internals.form;this.type==="submit"?t?.requestSubmit():this.type==="reset"&&t?.reset()}render(){let e=u`
      ${this.loading?u`<span class="spinner" aria-hidden="true"></span>`:v(this.icon)}
      ${this.iconOnly?c:u`<span class=${this.loading&&!this.icon?"label masked":"label"}><slot>${this.label}</slot></span>`}
    `,r=`button ${this.iconOnly?"icon-button":this.kind==="quiet"?"text-button":"pill"} ${this.kind}${this.loading?" loading":""}${this.icon||this.iconOnly?" has-icon":""}`,s=this.iconOnly?this.label||c:c;if(this.href){let n=this.target==="_blank";return u`<a class=${r} href=${this.disabled?c:this.href} target=${this.target||c} rel=${n?"noopener noreferrer":c}
        role=${this.disabled?"link":c} aria-disabled=${this.disabled?"true":c} aria-busy=${this.loading?"true":c} aria-label=${s} @click=${this.onClick}>${e}</a>`}return u`<button class=${r} type="button" ?disabled=${this.disabled} aria-busy=${this.loading?"true":c} aria-label=${s} @click=${this.onClick}>${e}</button>`}};k.luName="button";k.formAssociated=!0;k.shadowRootOptions={...y.shadowRootOptions,delegatesFocus:!0};k.properties={kind:{type:String,reflect:!0},icon:{type:String},iconOnly:{type:Boolean,attribute:"icon-only",reflect:!0},label:{type:String},loading:{type:Boolean,reflect:!0},disabled:{type:Boolean,reflect:!0},href:{type:String},target:{type:String},type:{type:String}};k.styles=[w,W,tr,m`
      :host { display: inline-flex; min-width: 0; max-width: 100%; vertical-align: middle; }
      :host([hidden]) { display: none; }
      .button { position: relative; text-decoration: none; min-width: var(--lu-target); max-width: 100%; font-family: var(--lu-font); -webkit-tap-highlight-color: transparent; user-select: none; -webkit-user-select: none; }
      .label { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .label.masked { color: transparent; }
      .pill .icon, .text-button .icon { --lu-icon: 20px; }
      .text-button { gap: var(--lu-space-2); color: var(--lu-ink); }
      .icon-button { color: var(--lu-ink); }
      .icon-button.secondary { background: var(--lu-glass-raised); box-shadow: var(--lu-highlight-rest); border: 1px solid var(--lu-edge-raised); }
      .icon-button.primary { color: var(--lu-accent-ink); background: var(--lu-accent); }
      .icon-button.danger:not(:disabled, [aria-disabled="true"]) { color: color-mix(in srgb, var(--lu-danger) 70%, var(--lu-ink)); background: color-mix(in srgb, var(--lu-danger) 18%, var(--lu-glass-raised)); border: 1px solid color-mix(in srgb, var(--lu-danger) 55%, var(--lu-edge)); }
      /* Where the browser can pick black or white text for the theme's accent colour, the label stays readable even on a light accent. */
      @supports (color: contrast-color(red)) { .pill.primary:not(:disabled), .icon-button.primary:not(:disabled) { color: contrast-color(var(--lu-accent)); } }
      .button:disabled, .button[aria-disabled="true"] { cursor: not-allowed; }
      .icon-button:disabled, .text-button:disabled, .text-button[aria-disabled="true"], .icon-button[aria-disabled="true"] { opacity: var(--lu-material-disabled-opacity); }
      .button[aria-disabled="true"]:is(:active, [data-pressed]) { background-image: none; }
      @media (hover: hover) and (pointer: fine) {
        .pill.primary:hover:not(:disabled), .icon-button:hover:not(:disabled) { background-image: linear-gradient(var(--lu-material-hover-wash), var(--lu-material-hover-wash)); }
        .text-button:hover:not(:disabled) { background: var(--lu-material-hover-wash); }
      }
      /* Loading: the spinner takes the icon's place (or sits centred over a hidden label), so the width never changes. */
      .spinner { flex: none; width: 18px; height: 18px; border: 2px solid currentColor; border-right-color: transparent; border-radius: 50%; }
      .loading:not(.has-icon) .spinner { position: absolute; inset: 0; margin: auto; }
      .loading { cursor: progress; }
      @media (prefers-reduced-motion: no-preference) { .spinner { animation: lu-spin 0.9s linear infinite; } }
      @keyframes lu-spin { to { transform: rotate(360deg); } }
      @media (forced-colors: active) {
        .button { border: 1px solid ButtonText; }
        .button:disabled, .button[aria-disabled="true"] { border-color: GrayText; color: GrayText; }
      }
    `];var Ft="M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z";function zt(i,e,t){if(t<=0)return null;switch(i){case"ArrowRight":case"ArrowDown":return(e+1+t)%t;case"ArrowLeft":case"ArrowUp":return(e-1+t)%t;case"Home":return 0;case"End":return t-1;default:return null}}var P=class extends g{constructor(){super(),this.options=[],this.value="",this.label="",this.disabled=!1}willUpdate(){this.toggleAttribute("data-tall",this.options.length===0||this.options.some(e=>e.count!==void 0||e.icon))}choose(e){this.disabled||e===this.value||(this.value=e,this.emit("lu-change",{value:e}))}onKeydown(e){let t=this.options.findIndex(n=>n.value===this.value),r=zt(e.key,Math.max(0,t),this.options.length);if(r===null)return;e.preventDefault(),this.renderRoot.querySelectorAll("button")[r]?.focus();let s=this.options[r];s&&this.choose(s.value)}onSelect(e){this.choose(e.target.value)}render(){let e=this.options.some(r=>r.value===this.value),t=u`<div class="tray" role="radiogroup" aria-label=${this.label||c} aria-disabled=${this.disabled?"true":c}>
      ${this.options.map((r,s)=>{let n=r.value===this.value,o=n||!e&&s===0,l=r.icon||r.count!==void 0;return u`<button type="button" role="radio" class="segment" aria-checked=${n?"true":"false"} tabindex=${o?0:-1} ?disabled=${this.disabled}
          @click=${()=>this.choose(r.value)} @keydown=${this.onKeydown}>
          <span class="name">${r.label}</span>
          ${l?u`<span class="meta">${v(r.icon)}${r.count??c}</span>`:c}
        </button>`})}
    </div>`;return this.options.length<=3?t:u`${t}<div class="picker">
      <select aria-label=${this.label||c} ?disabled=${this.disabled} @change=${this.onSelect}>
        ${this.options.map(r=>u`<option value=${r.value} .selected=${r.value===this.value}>${r.count===void 0?r.label:`${r.label} (${r.count})`}</option>`)}
      </select>
      ${v(Ft)}
    </div>`}};P.luName="segmented";P.properties={options:{attribute:!1},value:{type:String},label:{type:String},disabled:{type:Boolean,reflect:!0}};P.styles=[w,m`
      /* The height is reserved up front, so the page below doesn't shift when the options render. */
      :host { display: block; min-width: 0; max-width: 480px; container-type: inline-size; min-height: calc(var(--lu-target) + var(--lu-space-1) * 2 + 2px); }
      :host([data-tall]) { min-height: calc(var(--lu-row) + var(--lu-space-1) * 2 + 2px); }
      :host([hidden]) { display: none; }
      .tray { display: flex; gap: var(--lu-space-1); padding: var(--lu-space-1); border: 1px solid var(--lu-edge); border-radius: var(--lu-radius-control); background: var(--lu-material-well); box-shadow: var(--lu-neumorphic-inset); }
      .segment { position: relative; display: grid; flex: 1 1 0; min-width: 0; min-height: var(--lu-target); align-content: center; justify-items: center; gap: 2px; padding: var(--lu-space-1) var(--lu-space-2); border: 1px solid transparent; border-radius: max(calc(var(--lu-radius-control) - 5px), 6px); color: var(--lu-ink-2); background: transparent; font: 500 var(--lu-type-label)/1.2 var(--lu-font); cursor: pointer; transition: background-color var(--lu-motion-label) var(--lu-ease); -webkit-tap-highlight-color: transparent; user-select: none; -webkit-user-select: none; }
      :host([data-tall]) .segment { min-height: var(--lu-row); }
      .segment[aria-checked="true"] { color: var(--lu-ink); background: var(--lu-glass-raised); border-color: var(--lu-edge-raised); box-shadow: var(--lu-highlight-raised); font-weight: 600; }
      .segment[aria-checked="true"]::after { content: ""; position: absolute; top: var(--lu-space-2); right: var(--lu-space-2); width: 6px; height: 6px; border-radius: 50%; background: var(--lu-accent); }
      .segment:is(:active, [data-pressed]):not(:disabled) { background-image: linear-gradient(var(--lu-material-press-wash), var(--lu-material-press-wash)); transition: none; }
      .segment:disabled { cursor: not-allowed; opacity: var(--lu-material-disabled-opacity); }
      @media (hover: hover) and (pointer: fine) { .segment[aria-checked="false"]:hover:not(:disabled) { background: var(--lu-material-hover-wash); } }
      .name { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .meta { display: inline-flex; align-items: center; gap: var(--lu-space-1); font-size: var(--lu-type-caption); font-variant-numeric: tabular-nums; }
      .meta .icon { --lu-icon: 14px; }

      /* More than 3 options and a narrow container: a native select instead of squeezed labels. */
      .picker { display: none; position: relative; }
      select { width: 100%; min-height: var(--lu-target); padding: 0 calc(var(--lu-space-3) + 24px) 0 var(--lu-space-4); border: 1px solid var(--lu-edge-raised); border-radius: var(--lu-radius-control); color: var(--lu-ink); background: var(--lu-glass-raised); color-scheme: inherit; font: 600 var(--lu-type-label)/1.2 var(--lu-font); appearance: none; -webkit-appearance: none; cursor: pointer; text-overflow: ellipsis; }
      select:disabled { opacity: var(--lu-material-disabled-opacity); cursor: not-allowed; }
      .picker .icon { position: absolute; top: 50%; right: var(--lu-space-3); translate: 0 -50%; pointer-events: none; color: var(--lu-ink); }
      @container (max-width: 359px) {
        .tray:has(~ .picker) { display: none; }
        .picker { display: block; }
      }
      @media (prefers-reduced-motion: reduce) { .segment { transition: none; } }
      @media (forced-colors: active) { .segment[aria-checked="true"] { border-color: Highlight; border-width: 2px; } }
    `];function Bt(i){if(!Number.isFinite(i))return 0;let e=String(Math.abs(i)),t=/e-(\d+)$/.exec(e);return t?Math.min(10,Number(t[1])+(e.split("e")[0].split(".")[1]?.length??0)):Math.min(10,e.split(".")[1]?.length??0)}function Xe(i){let{min:e,step:t}=ye(i);return Math.max(Bt(t),Bt(e))}function ir(i,e){return Number(i.toFixed(Math.min(10,Math.max(0,e))))}function ye(i){let e=Number.isFinite(i.min)?i.min:0,t=Number.isFinite(i.max)?Math.max(i.max,e):e,r=Number.isFinite(i.step)&&i.step>0?i.step:1;return{min:e,max:t,step:r}}function rr(i){return Math.floor((i.max-i.min)/i.step+1e-9)}function sr(i,e){let t=Math.min(rr(e),Math.max(0,i));return ir(e.min+t*e.step,Xe(e))}function Gt(i,e){let t=ye(e);return Number.isFinite(i)?sr(Math.round((i-t.min)/t.step),t):t.min}function qt(i,e,t){return new Intl.NumberFormat(t,{minimumFractionDigits:e,maximumFractionDigits:e}).format(i)}function Yt(i,e){return e===""?i:/^[%°]/.test(e)?`${i}${e}`:`${i} ${e}`}var Ze={now:()=>Date.now(),setTimeout:(i,e)=>globalThis.setTimeout(i,e),clearTimeout:i=>globalThis.clearTimeout(i)};function Wt(i,e,t=Ze){let r=-1/0,s=null,n=null,o=a=>{r=t.now(),i(...a)},l=(...a)=>{let d=t.now()-r;if(d>=e&&s===null){o(a);return}n=a,s===null&&(s=t.setTimeout(()=>{s=null;let h=n;n=null,h&&o(h)},Math.max(0,e-d)))};return l.flush=()=>{s!==null&&t.clearTimeout(s),s=null;let a=n;n=null,a&&o(a)},l.cancel=()=>{s!==null&&t.clearTimeout(s),s=null,n=null},Object.defineProperty(l,"pending",{get:()=>n!==null}),l}function jt(i,e){let{min:t,max:r}=ye(e);return r<=t?0:Math.min(1,Math.max(0,(i-t)/(r-t)))}var Qe=(i,e)=>({value:e,dragging:i.dragging}),Kt=i=>({value:i.value,dragging:!0}),Je=i=>({value:i.value,dragging:!1});function Xt(i,e){return i.dragging?i:{value:e,dragging:!1}}var nr=100,R=class extends g{constructor(){super(),this.release=()=>{window.removeEventListener("pointerup",this.release),window.removeEventListener("pointercancel",this.release),this.shown.dragging&&(this.shown=Je(this.shown),this.requestUpdate())},this.value=0,this.min=0,this.max=100,this.step=1,this.label="",this.unit="",this.disabled=!1,this.shown={value:0,dragging:!1},this.sendInput=Wt(e=>this.emit("lu-input",{value:e}),nr)}get range(){return{min:this.min,max:this.max,step:this.step}}disconnectedCallback(){super.disconnectedCallback(),this.release(),this.sendInput.cancel()}willUpdate(e){(e.has("value")||e.has("min")||e.has("max")||e.has("step"))&&(this.shown=Xt(this.shown,Gt(this.value,this.range)))}updated(){let e=this.renderRoot.querySelector("input");e&&!this.shown.dragging&&(e.value=String(this.shown.value));let t=this.renderRoot.querySelector(".fill");t&&(t.style.transform=`scaleX(${jt(this.shown.value,this.range)})`)}onPointerDown(){this.disabled||(this.shown=Kt(this.shown),window.addEventListener("pointerup",this.release),window.addEventListener("pointercancel",this.release))}onInput(e){let t=Number(e.target.value);this.shown=Qe(this.shown,t),this.requestUpdate(),this.sendInput(t)}onChange(e){let t=Number(e.target.value);this.shown=Je(Qe(this.shown,t)),this.sendInput.flush(),this.value=t,this.emit("lu-change",{value:t})}render(){let e=Xe(this.range),t=Yt(qt(this.shown.value,e),this.unit);return u`<div class="slider">
      <label class="name" for="range">${this.label}</label>
      <div class="control">
        <div class="track"><div class="fill"></div></div>
        <input id="range" type="range" min=${this.min} max=${this.max} step=${this.step} ?disabled=${this.disabled} aria-valuetext=${t||c}
          @pointerdown=${this.onPointerDown} @input=${this.onInput} @change=${this.onChange} />
      </div>
      <output class="value" for="range">${t}</output>
    </div>`}};R.luName="slider";R.properties={value:{type:Number},min:{type:Number},max:{type:Number},step:{type:Number},label:{type:String},unit:{type:String},disabled:{type:Boolean,reflect:!0}};R.styles=[w,m`
      :host { display: block; min-width: 0; container-type: inline-size; --thumb: 28px; }
      :host([hidden]) { display: none; }
      .slider { display: grid; grid-template-columns: minmax(0, 1fr) auto; column-gap: var(--lu-space-3); align-items: center; color: var(--lu-ink); font: 500 var(--lu-type-label)/1.25 var(--lu-font); }
      .name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .value { justify-self: end; color: var(--lu-ink); font-variant-numeric: tabular-nums; white-space: nowrap; }
      .control { position: relative; grid-column: 1 / -1; grid-row: 2; height: var(--lu-target); }
      :host([disabled]) .name { color: var(--lu-ink-3); }
      :host([disabled]) .control { opacity: var(--lu-material-disabled-opacity); }
      /* The track stops half a thumb short of each end, so the fill ends exactly under the thumb's centre. */
      .track { position: absolute; inset: 50% calc(var(--thumb) / 2) auto; height: 6px; translate: 0 -50%; overflow: hidden; border-radius: var(--lu-radius-pill); background: var(--lu-track-off); box-shadow: var(--lu-neumorphic-inset); pointer-events: none; }
      .fill { position: absolute; inset: 0; transform-origin: left center; transform: scaleX(0); background: var(--lu-track-readable); }
      input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; padding: 0; background: transparent; cursor: pointer; touch-action: pan-y; -webkit-appearance: none; appearance: none; -webkit-tap-highlight-color: transparent; }
      input:disabled { cursor: not-allowed; }
      input:focus-visible { box-shadow: none !important; }
      input::-webkit-slider-runnable-track { height: 100%; background: transparent; }
      input::-moz-range-track { height: 100%; background: transparent; }
      input::-webkit-slider-thumb { -webkit-appearance: none; width: var(--thumb); height: var(--thumb); margin-top: calc((var(--lu-target) - var(--thumb)) / 2); border: 2px solid var(--lu-ink); border-radius: 50%; background: var(--lu-canvas); box-shadow: var(--lu-highlight-raised), var(--lu-neumorphic-raised); }
      input::-moz-range-thumb { box-sizing: border-box; width: var(--thumb); height: var(--thumb); border: 2px solid var(--lu-ink); border-radius: 50%; background: var(--lu-canvas); box-shadow: var(--lu-highlight-raised), var(--lu-neumorphic-raised); }
      input:not(:disabled):active::-webkit-slider-thumb { background-image: linear-gradient(var(--lu-material-press-wash), var(--lu-material-press-wash)); }
      input:not(:disabled):active::-moz-range-thumb { background-image: linear-gradient(var(--lu-material-press-wash), var(--lu-material-press-wash)); }
      /* Keyboard focus lands on the thumb as light: a wash around it and a landing bar inside it. */
      input:focus-visible::-webkit-slider-thumb { box-shadow: var(--lu-highlight-raised), 0 0 0 6px var(--lu-focus-wash), inset 0 -4px 0 var(--lu-ink); }
      input:focus-visible::-moz-range-thumb { box-shadow: var(--lu-highlight-raised), 0 0 0 6px var(--lu-focus-wash), inset 0 -4px 0 var(--lu-ink); }
      /* Wide containers: label, track and value share one row. */
      @container (min-width: 480px) {
        .slider { grid-template-columns: minmax(96px, 30%) minmax(0, 1fr) minmax(48px, auto); }
        .control { grid-column: 2; grid-row: 1; }
        .value { grid-column: 3; grid-row: 1; }
      }
      @media (forced-colors: active) { .track { border: 1px solid CanvasText; } .fill { background: Highlight; } input::-webkit-slider-thumb { background: ButtonFace; } }
    `];var or=m`
  :host { display: grid; width: 100%; min-width: 0; max-width: var(--lu-content-max); margin-inline: auto; gap: var(--lu-gutter); --lu-grid-min: var(--lu-tile-min); --lu-grid-floor: 1; grid-template-columns: repeat(auto-fill, minmax(min(var(--lu-grid-min), calc((100% - (var(--lu-grid-floor) - 1) * var(--lu-gutter)) / var(--lu-grid-floor))), 1fr)); }
  :host([kind="camera"]) { --lu-grid-min: var(--lu-tile-min-camera); }
  :host([kind="species"]) { --lu-grid-min: var(--lu-tile-min-species); --lu-grid-floor: 2; }
  :host([kind="visit"]) { --lu-grid-min: var(--lu-tile-min-visit); }
  ::slotted(*) { width: 100%; min-width: 0; max-width: var(--lu-tile-max); justify-self: center; }
`,V=class extends g{constructor(){super(),this.kind="custom",this.min=0,this.lazy=!1}willUpdate(e){e.has("min")&&(this.min>0?this.style.setProperty("--lu-grid-min",`${this.min}px`):this.style.removeProperty("--lu-grid-min"))}render(){return u`<slot></slot>`}};V.luName="grid";V.properties={kind:{type:String,reflect:!0},min:{type:Number},lazy:{type:Boolean,reflect:!0}};V.styles=[w,or,m`
    :host([lazy]) { content-visibility: auto; contain-intrinsic-size: auto 600px; }
  `];var A={compact:680,wide:900,short:500,phone:600,smartMinHeight:440,hysteresis:20};var Zt={press:90,label:120,focus:150,card:180,layer:220,exit:180,scroll:300,reduce:120,reorder:600,hold:1500};var F={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},we=i=>(...e)=>({_$litDirective$:i,values:e}),j=class{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,t,r){this._$Ct=e,this._$AM=t,this._$Ci=r}_$AS(e,t){return this.update(e,t)}update(e,t){return this.render(...t)}};var Qt=new Map,oe=new WeakMap;function ar(i){let e=Qt.get(i);return e||(e=new IntersectionObserver(t=>{for(let r of t)for(let s of oe.get(r.target)??[])s(r.isIntersecting)},{rootMargin:i}),Qt.set(i,e)),e}function lr(i,e,t="0px"){if(typeof IntersectionObserver>"u")return e(!0),()=>{};let r=oe.get(i);r||oe.set(i,r=new Set),r.add(e);let s=ar(t);return s.observe(i),()=>{let n=oe.get(i);n?.delete(e),(!n||n.size===0)&&(oe.delete(i),s.unobserve(i))}}var _e=class{constructor(e,t={}){this.visible=!1,this._host=e,this._rootMargin=t.rootMargin??"0px",this._target=t.target,this._onChange=t.onChange,e.addController(this)}hostConnected(){this.observe()}hostDisconnected(){this._stop?.(),this._stop=void 0,this.visible=!1}observe(){this._stop?.();let e=this._target?this._target():this._host;e&&(this._stop=lr(e,t=>{t!==this.visible&&(this.visible=t,this._onChange?.(t),this._host.requestUpdate())},this._rootMargin))}};var dr='button, a[href], [role="radio"], [role="option"], [role="tab"], summary, [data-press]';function Jt(i){let e=null,t=0,r=["pointerup","pointercancel","dragstart","contextmenu"],s=l=>{let a=l?window.addEventListener.bind(window):window.removeEventListener.bind(window);for(let d of r)a(d,n,!0);a("scroll",n,{capture:!0,passive:!0})};function n(){window.clearTimeout(t);let l=e;e=null,s(!1),l&&window.requestAnimationFrame(()=>window.requestAnimationFrame(()=>l.removeAttribute("data-pressed")))}let o=l=>{let a=l;if(!(a.pointerType==="mouse"&&a.button!==0)){for(let d of a.composedPath())if(!(!(d instanceof HTMLElement)||!d.matches(dr))){if(d.disabled||d.getAttribute("aria-disabled")==="true")return;n(),e=d,d.setAttribute("data-pressed",""),t=window.setTimeout(n,1500),s(!0);return}}};return i.addEventListener("pointerdown",o,{capture:!0,passive:!0}),()=>{i.removeEventListener("pointerdown",o,!0),n()}}function ei(){let i=document.activeElement;for(;i instanceof HTMLElement&&i.shadowRoot?.activeElement;)i=i.shadowRoot.activeElement;return i instanceof HTMLElement?i:null}function ti(i){return i instanceof HTMLTextAreaElement?!0:i instanceof HTMLInputElement?["text","search","email","url","tel","password","number",""].includes(i.type):i instanceof HTMLElement&&i.isContentEditable}var{I:an}=Dt;var ii=i=>i.strings===void 0;var cr={},$e=(i,e=cr)=>i._$AH=e;var ri=we(class extends j{constructor(){super(...arguments),this.key=c}render(i,e){return this.key=i,e}update(i,[e,t]){return e!==this.key&&($e(i),this.key=e),t}});var si="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z",ni="M20,12A8,8 0 0,1 12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4C12.76,4 13.5,4.11 14.2,4.31L15.77,2.74C14.61,2.26 13.34,2 12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12M7.91,10.08L6.5,11.5L11,16L21,6L19.59,4.58L11,13.17L7.91,10.08Z",oi="M11,15H13V17H11V15M11,7H13V13H11V7M12,2C6.47,2 2,6.5 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20Z";var et={standard:4e3,action:5e3,error:8e3},ai=0;function ur(){return ai+=1,`lu-toast-${ai}`}function hr(i,e,t){let r=i==="error"?et.error:et.standard;if(e!==void 0&&!Number.isNaN(e)&&e>=0){if(e===0||e===1/0)return 0;r=e}return t?Math.max(r,et.action):r}var ke=class{constructor(e={}){this._current=null,this._waiting=[],this._generation=0,this._timer=null,this._deadline=0,this._remaining=0,this._holds=new Set,this._scheduler=e.scheduler??Ze,this._onChange=e.onChange}get current(){return this._current?.toast??null}get pending(){return this._waiting.length}show(e){let t=e.id??ur(),r={id:t,dismiss:()=>this.dismiss(t)};if(!e.message)return r;let s=e.actionLabel??"",n=e.onAction,o=s!==""&&n!==void 0,l={id:t,message:e.message,kind:e.kind??"info",actionLabel:o?s:"",onAction:o?n:void 0,durationMs:hr(e.kind,e.durationMs,o)};if(this._current?.toast.id===t)return this._present(l),r;let a=this._waiting.findIndex(d=>d.id===t);return a>=0?this._waiting[a]=l:this._current?this._waiting.push(l):this._present(l),r}dismiss(e){if(e===void 0||this._current?.toast.id===e){this._current&&this._closeCurrent();return}this._waiting=this._waiting.filter(t=>t.id!==e)}pause(e){if(this._holds.has(e))return;let t=this._holds.size===0;this._holds.add(e),t&&this._timer!==null&&(this._remaining=Math.max(0,this._deadline-this._scheduler.now()),this._clearTimer())}resume(e){!this._holds.delete(e)||this._holds.size>0||this._current&&this._current.toast.durationMs>0&&this._arm(this._remaining)}runAction(){let e=this._current?.entry.onAction;return e?(this._closeCurrent(),e(),!0):!1}takeAll(){let e=this._current?[this._current.entry,...this._waiting]:[...this._waiting];return this.clear(),e.map(t=>({id:t.id,message:t.message,kind:t.kind,actionLabel:t.actionLabel,onAction:t.onAction,durationMs:t.durationMs}))}clear(){this._clearTimer(),this._waiting=[],this._holds.clear(),this._current&&(this._current=null,this._onChange?.(null))}_present(e){this._clearTimer(),this._generation+=1,this._current={toast:{id:e.id,message:e.message,kind:e.kind,actionLabel:e.actionLabel,durationMs:e.durationMs,generation:this._generation},entry:e},this._remaining=e.durationMs,e.durationMs>0&&this._holds.size===0&&this._arm(e.durationMs),this._onChange?.(this._current.toast)}_closeCurrent(){this._clearTimer(),this._current=null;let e=this._waiting.shift();e?this._present(e):this._onChange?.(null)}_arm(e){this._clearTimer();let t=this._generation;this._deadline=this._scheduler.now()+e,this._timer=this._scheduler.setTimeout(()=>{this._current?.toast.generation===t&&(this._timer=null,this._closeCurrent())},e)}_clearTimer(){this._timer!==null&&(this._scheduler.clearTimeout(this._timer),this._timer=null)}};var li=new Set;function di(i){return li.add(i),()=>{li.delete(i)}}function ci(){return typeof HTMLElement<"u"&&"popover"in HTMLElement.prototype}var z=class extends g{constructor(){super(),this._queue=new ke({onChange:e=>this._onChange(e)}),this._watchingVisibility=!1,this._onVisibility=()=>{document.hidden?this._queue.pause("hidden"):this._queue.resume("hidden")},this._holdPointer=()=>this._queue.pause("pointer"),this._releasePointer=()=>this._queue.resume("pointer"),this._holdFocus=()=>this._queue.pause("focus"),this._releaseFocus=e=>{e.relatedTarget instanceof Node&&this.renderRoot.contains(e.relatedTarget)||this._queue.resume("focus")},this._runAction=()=>{this._queue.runAction()},this._dismiss=()=>this._queue.dismiss(),this.dismissLabel="Dismiss",this._view=null,this._announce=""}connectedCallback(){super.connectedCallback(),this._unregister=di(this)}disconnectedCallback(){super.disconnectedCallback(),this._unregister?.(),this._unregister=void 0,this._queue.clear(),clearTimeout(this._leaveTimer),this._view=null}show(e){return this._queue.show(e)}dismiss(e){this._queue.dismiss(e)}takeAll(){return this._queue.takeAll()}_onChange(e){if(clearTimeout(this._leaveTimer),this._queue.resume("pointer"),this._queue.resume("focus"),e){this._view={toast:e,leaving:!1},this._announce=e.message,this._watchVisibility(!0);return}this._announce="",this._watchVisibility(!1),this._view&&(this._view={toast:this._view.toast,leaving:!0},this._leaveTimer=setTimeout(()=>{this._view=null},Zt.exit))}_watchVisibility(e){e!==this._watchingVisibility&&(this._watchingVisibility=e,e?(document.addEventListener("visibilitychange",this._onVisibility),this._onVisibility()):(document.removeEventListener("visibilitychange",this._onVisibility),this._queue.resume("hidden")))}updated(e){if(!e.has("_view"))return;let t=this.renderRoot.querySelector(".toast");t&&ci()&&!t.matches(":popover-open")&&t.showPopover()}_renderToast(e){let{toast:t,leaving:r}=e,s=t.kind==="success"?v(ni,"icon mark"):t.kind==="error"?v(oi,"icon mark"):c;return u`<div class="toast ${t.kind}${r?" leaving":""}" popover=${ci()?"manual":c}
      @pointerenter=${this._holdPointer} @pointerleave=${this._releasePointer} @focusin=${this._holdFocus} @focusout=${this._releaseFocus}>
      ${s}
      <span class="message">${t.message}</span>
      ${t.actionLabel?u`<button class="text-button action" type="button" @click=${this._runAction}>${t.actionLabel}</button>`:c}
      <button class="icon-button dismiss" type="button" aria-label=${this.dismissLabel} @click=${this._dismiss}>${v(si)}</button>
    </div>`}render(){let e=this._view;return u`<div class="sr-only" role="status" aria-live="polite" aria-atomic="true">${this._announce}</div>${e?ri(e.toast.generation,this._renderToast(e)):c}`}};z.luName="toast";z.properties={dismissLabel:{type:String,attribute:"dismiss-label"},_view:{state:!0},_announce:{state:!0}};z.styles=[w,W,m`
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
    `];function ui(i,e){return i==="none"&&e==="coarse"?"touch":i==="hover"&&e==="fine"?"fine":"mixed"}function ae(i,e,t,r){return i>=e-(t?r:0)}function pr(i,e,t){if(e)return"rail";let r=A.hysteresis;return ae(i,A.wide,t==="tabs",r)?"tabs":ae(i,A.compact,t==="tabs"||t==="pills",r)?"pills":"bottom"}function hi(i,e){let t=A.hysteresis,r=i.pointer==="touch",s=i.height<=A.short+(e?.short?t:0),n=i.viewportWidth??i.width,o=ae(n,A.wide,e?.profile==="smart",t),l=i.height>=A.smartMinHeight-(e?.profile==="smart"?t:0),a;return r&&s&&o&&l?a="smart":!ae(i.width,A.phone,e?.profile&&e.profile!=="phone",t)||r&&s?a="phone":r||!ae(i.width,A.wide,e?.profile==="desktop",t)?a="tablet":a="desktop",{profile:a,short:s,touch:r,nav:pr(i.width,s,e?.nav)}}function mr(){return ti(ei())}function fr(){if(typeof matchMedia!="function")return"mixed";let i=matchMedia("(hover: hover)").matches?"hover":matchMedia("(hover: none)").matches?"none":void 0,e=matchMedia("(pointer: fine)").matches?"fine":matchMedia("(pointer: coarse)").matches?"coarse":"none";return ui(i,e)}var Ae=class{constructor(e,t={}){this.width=0,this.height=0,this.state={profile:"tablet",short:!1,touch:!1,nav:"pills"},this._resolved=!1,this._frame=0,this._refresh=()=>{this._apply(this._host.clientWidth)},this._host=e,this._card=t.mode==="card",this._onChange=t.onChange,e.addController(this)}hostConnected(){typeof ResizeObserver<"u"&&(this._observer=new ResizeObserver(()=>this._schedule()),this._observer.observe(this._host)),this._card||(window.addEventListener("resize",this._refresh),window.addEventListener("orientationchange",this._refresh)),this._apply(this._host.clientWidth)}hostDisconnected(){this._observer?.disconnect(),this._observer=void 0,this._frame&&window.cancelAnimationFrame(this._frame),this._frame=0,window.removeEventListener("resize",this._refresh),window.removeEventListener("orientationchange",this._refresh)}measure(){this._apply(this._host.clientWidth)}_schedule(){this._frame||(this._frame=window.requestAnimationFrame(()=>{this._frame=0,this._apply(this._host.clientWidth)}))}_apply(e){let t=Math.round(e);if(t<=0)return;let r=this.height,s=this._card?1e3:Math.round(window.innerHeight);!this._card&&this._resolved&&s<r&&mr()&&(s=r);let n=fr(),o=this._card?t:Math.round(window.innerWidth),l=hi({width:t,height:s,viewportWidth:o,pointer:n},this._resolved?this.state:void 0),a=this.state;if(!(!this._resolved||Math.abs(t-this.width)>1||s!==this.height||l.profile!==a.profile||l.short!==a.short||l.touch!==a.touch||l.nav!==a.nav))return;this.width=t,this.height=s,this.state=l,this._resolved=!0;let h=this._host;h.setAttribute("data-lu-profile",l.profile),h.toggleAttribute("data-lu-short",l.short),h.toggleAttribute("data-lu-touch",l.touch),this._card?h.removeAttribute("data-lu-nav"):h.setAttribute("data-lu-nav",l.nav),h.requestUpdate(),this._onChange?.(l)}};var pi=m`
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
`;var C=class extends g{get panelWidth(){return this._profile?.width??0}get profile(){return this._profile?.state}constructor(){super(),this._profile=null,this._profileMode=null,this._stopPresses=null,this._onToast=e=>{let t=this.renderRoot.querySelector("[data-toast]");t&&(t.show(e.detail),e.preventDefault(),e.stopPropagation())},this.mode="card"}connectedCallback(){this._syncProfile(),super.connectedCallback(),this.addEventListener("lu-toast",this._onToast),this._stopPresses??=Jt(this)}disconnectedCallback(){super.disconnectedCallback(),this.removeEventListener("lu-toast",this._onToast),this._stopPresses?.(),this._stopPresses=null}willUpdate(e){e.has("mode")&&this._syncProfile()}_syncProfile(){this._profile&&this._profileMode===this.mode||(this._profile&&(this._profile.hostDisconnected(),this.removeController(this._profile)),this._profile=new Ae(this,{mode:this.mode==="panel"?"panel":"card",onChange:e=>{this.emit("lu-profile-change",e)}}),this._profileMode=this.mode)}render(){return f`<slot></slot><${this.luTag("toast")} data-toast></${this.luTag("toast")}>`}};C.luName="root";C.luDeps=[z];C.properties={mode:{type:String,reflect:!0}};C.styles=[pi,w,m`
    :host { display: block; container-type: inline-size; color: var(--lu-ink); font-family: var(--lu-font); }
  `];function mi(i){let e=new Date(i);return new Date(e.getFullYear(),e.getMonth(),e.getDate()).getTime()}function fi(i,e=Date.now(),t){let r=e-i;if(!(r>=6e4))return"just now";if(r<36e5)return`${Math.floor(r/6e4)} min ago`;if(r<864e5)return`${Math.floor(r/36e5)} h ago`;if(Math.round((mi(e)-mi(i))/864e5)<=1)return"yesterday";let n=new Date(i).getFullYear()===new Date(e).getFullYear();return new Date(i).toLocaleDateString(t,n?{month:"short",day:"numeric"}:{year:"numeric",month:"short",day:"numeric"})}var gr=3e4,vr={rows:3,thumbs:4,tiles:6,text:3},gi={loading:"",empty:"mdi:inbox-outline",error:"mdi:alert-circle-outline",stale:"mdi:clock-alert-outline"},M=class extends g{constructor(){super(),this._inView=new _e(this),this.kind="empty",this.variant="rows",this.count=0,this.heading="",this.message="",this.icon="",this.since=0,this.retryLabel="Retry",this.tile="custom",this.ratio="4/3",this.compact=!1,this._hasContent=!1}connectedCallback(){super.connectedCallback(),this._syncTimer()}disconnectedCallback(){super.disconnectedCallback(),this._syncTimer()}updated(){this._syncTimer()}_syncTimer(){let e=this.isConnected&&this.kind==="stale"&&this.since>0&&this._inView.visible;e&&this._timer===void 0?this._timer=setInterval(()=>this.requestUpdate(),gr):!e&&this._timer!==void 0&&(clearInterval(this._timer),this._timer=void 0)}_contentChanged(e){let t=e.target;this._hasContent=t.assignedNodes({flatten:!0}).some(r=>r.nodeType===Node.ELEMENT_NODE||(r.textContent??"").trim()!=="")}_retry(){this.emit("lu-retry")}_renderSkeleton(){let e=this.count>0?this.count:vr[this.variant],t=this.heading||"Loading",r=Array.from({length:e},(n,o)=>o),s;if(this.variant==="rows")s=f`<div class="rows" aria-hidden="true">${r.map(()=>f`<div class="row-bone"><span class="bone lead"></span><span class="lines"><span class="bone l1"></span><span class="bone l2"></span></span></div>`)}</div>`;else if(this.variant==="thumbs")s=f`<div class="thumbs" aria-hidden="true">${r.map(()=>f`<span class="thumb-bone"></span>`)}</div>`;else if(this.variant==="tiles"){let n=this.luTag("grid");s=f`<${n} kind=${this.tile} aria-hidden="true">${r.map(()=>f`<div class="tile-bone"><span class="bone art" style=${`aspect-ratio: ${this.ratio}`}></span><span class="bone c1"></span><span class="bone c2"></span></div>`)}</${n}>`}else s=f`<div class="text" aria-hidden="true">${r.map(()=>f`<span class="bone"></span>`)}</div>`;return f`<div role="status"><span class="sr-only">${t}</span>${s}</div>`}_renderMessage(e,t){let r=this.icon||(this.kind==="empty"&&t?"":gi[this.kind]),s=this.kind==="error"?f`<button class=${t?"text-button":"pill secondary"} type="button" @click=${this._retry}>${this.retryLabel}</button>`:c,n=f`<span class="copy">${this.heading?f`<p class="heading">${this.heading}</p>`:c}${this.message?f`<p class="message">${this.message}</p>`:c}</span>`;return t?f`<div class=${`line ${this._hasContent?"after":""}`} role=${e}>${v(r)}${n}<slot name="action"></slot>${s}</div>`:f`<div class="block" role=${e}>${v(r)}${n}<div class="actions"><slot name="action"></slot>${s}</div></div>`}_renderStale(){let e=this.since>0?f`Showing data from <time datetime=${new Date(this.since).toISOString()}>${fi(this.since)}</time>`:f`Showing older data`;return f`<div class="line strip before">${v(this.icon||gi.stale)}<span class="copy"><span>${e}${this.message?f` · ${this.message}`:c}</span></span><slot name="action"></slot></div>`}render(){if(this.kind==="loading")return this._renderSkeleton();if(this.kind==="empty")return this._renderMessage("status",this.compact);let e=f`<slot @slotchange=${this._contentChanged}></slot>`;return this.kind==="stale"?f`${this._renderStale()}${e}`:f`${e}${this._renderMessage("alert",this.compact||this._hasContent)}`}};M.luName="state";M.luDeps=[V];M.properties={kind:{type:String,reflect:!0},variant:{type:String,reflect:!0},count:{type:Number},heading:{type:String},message:{type:String},icon:{type:String},since:{type:Number},retryLabel:{type:String,attribute:"retry-label"},tile:{type:String},ratio:{type:String},compact:{type:Boolean,reflect:!0},_hasContent:{state:!0}};M.styles=[w,W,m`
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
  `];var tt=we(class extends j{constructor(i){if(super(i),i.type!==F.PROPERTY&&i.type!==F.ATTRIBUTE&&i.type!==F.BOOLEAN_ATTRIBUTE)throw Error("The `live` directive is not allowed on child or event bindings");if(!ii(i))throw Error("`live` bindings can only contain a single expression")}render(i){return i}update(i,[e]){if(e===_||e===c)return e;let t=i.element,r=i.name;if(i.type===F.PROPERTY){if(e===t[r])return _}else if(i.type===F.BOOLEAN_ATTRIBUTE){if(!!e===t.hasAttribute(r))return _}else if(i.type===F.ATTRIBUTE&&t.getAttribute(r)===e+"")return _;return $e(i),e}});var it="custom:therafree-card";function L(i){let e={type:it},t=typeof i?.device=="string"?i.device.trim():"";t&&(e.device=t);let r=typeof i?.image=="string"?i.image.trim():"";return r&&(e.image=r,e.image_fit=i?.image_fit==="cover"?"cover":"contain"),i?.show_history===!1&&(e.show_history=!1),e}var vi=["battery","speed","percussions","last_used","last_session","used_today","last_seen","signal","switched_on","running","charging","needs_charge","set_speed","motor"],le={battery:{domain:"sensor",suffix:"battery"},speed:{domain:"sensor",suffix:"speed"},percussions:{domain:"sensor",suffix:"percussions"},last_used:{domain:"sensor",suffix:"last_used"},last_session:{domain:"sensor",suffix:"last_session"},used_today:{domain:"sensor",suffix:"used_today"},last_seen:{domain:"sensor",suffix:"last_seen"},signal:{domain:"sensor",suffix:"signal"},switched_on:{domain:"binary_sensor",suffix:"switched_on"},running:{domain:"binary_sensor",suffix:"running"},charging:{domain:"binary_sensor",suffix:"charging"},needs_charge:{domain:"binary_sensor",suffix:"needs_charge"},set_speed:{domain:"number",suffix:"speed"},motor:{domain:"switch",suffix:"motor"}},Se="therafree/list",bi="therafree/subscribe";var br=i=>{let e=new Date(i);return e.setHours(0,0,0,0),e.getTime()},xi=i=>{let e=new Date(i);return e.setDate(e.getDate()+1),e.getTime()};function xr(i){if(typeof i.lc=="number")return i.lc*1e3;if(typeof i.lu=="number")return i.lu*1e3;let e=i.last_changed??i.last_updated,t=e?Date.parse(e):NaN;return Number.isFinite(t)?t:void 0}function rt(i,e=7){let t=br(i);for(let r=1;r<e;r++){let s=new Date(t);s.setDate(s.getDate()-1),t=s.getTime()}return t}function yi(i,e,t=7){let r=rt(e,t),s=[];for(let o=r;o<=e;o=xi(o))s.push({day:o,minutes:0});let n=i.map(o=>({at:xr(o),on:(o.s??o.state)==="on"})).filter(o=>o.at!==void 0).sort((o,l)=>o.at-l.at);for(let o=0;o<n.length;o++){if(!n[o].on)continue;let l=Math.max(n[o].at,r),a=Math.min(n[o+1]?.at??e,e);for(let d of s){let h=xi(d.day),p=Math.min(a,h)-Math.max(l,d.day);p>0&&(d.minutes+=p/6e4)}}return s}var wi=i=>{let e=new Date(i);return e.setHours(0,0,0,0),e.getTime()};function st(i,e,t){let r=e-i;if(!(r>=6e4))return"just now";if(r<36e5)return`${Math.floor(r/6e4)} min ago`;if(r<864e5)return`${Math.floor(r/36e5)} h ago`;if(Math.round((wi(e)-wi(i))/864e5)<=1)return"yesterday";let n=new Date(i).getFullYear()===new Date(e).getFullYear();return new Date(i).toLocaleDateString(t,n?{month:"short",day:"numeric"}:{year:"numeric",month:"short",day:"numeric"})}function nt(i){let e=Math.max(0,Math.round(i));if(e<60)return`${e} s`;let t=Math.round(e/60);if(t<60)return`${t} min`;let r=Math.floor(t/60);return t%60?`${r} h ${t%60} min`:`${r} h`}var Ee=i=>Math.round(i)===0?"0 min":nt(i*60),Te=(i,e)=>Math.round(i).toLocaleString(e);function Ce(i){if(!i)return;let e=Date.parse(i);return Number.isFinite(e)?e:void 0}function K(i){if(i==null||i===""||i==="unknown"||i==="unavailable")return;let e=Number(i);return Number.isFinite(e)?e:void 0}var $i=3,Me=6,ki=60,Ai=[1750,2100,2400],ot={min:1750,max:2400,step:50};function yr(i,e){let t=e>0?e:ki,r=Math.max(0,i),s=Math.min(100,r*100/t),n=r<=0?"None":s<30?"Low":s<=60?"Optimal":"High";return{pounds:Math.round(r),percent:s,lit:r<=0?0:Math.min(Me,Math.ceil(s/100*Me)),label:n}}function wr(i,e=Ai){let t=0;return e.forEach((r,s)=>{Math.abs(r-i)<Math.abs(e[t]-i)&&(t=s)}),Math.min($i,t+1)}var _i={kind:"nodevice",title:"Theragun",phase:"off",speed:0,charging:!1,low:!1,battery:void 0,lastSeen:void 0,pills:[],percussions:void 0,pressure:void 0,controls:void 0,usedToday:void 0,lastSession:void 0,lastUsed:void 0},at=(i,e=_i.title)=>({..._i,kind:i,title:e});function Si({device:i,states:e,live:t,pending:r}){if(!i)return at("nodevice");let s=i.entity_ids,n=Ne=>{let J=s[Ne];return J?e[J]?.state:void 0};if(["battery","switched_on","last_seen"].every(Ne=>{let J=n(Ne);return J===void 0||J==="unavailable"})&&!t?.connected)return at("unavailable",i.title);let l=t?.connected===!0,a=$r(t,n("battery")),d=Ce(t?.last_seen)??Ce(n("last_seen")),h=l||t?.switched_on===!0||n("switched_on")==="on";if(!h&&a===void 0&&d===void 0)return at("neverseen",i.title);let p=t?.rpm_presets?.length?t.rpm_presets:Ai,b=l?r:void 0,x=t?.state==="running"||t?.state==="preset_running",$=h&&(b!==void 0?b>0:l?x:n("running")==="on"),Oi=b?wr(b,p):t?.speed_level??K(n("speed")),ht=$?Math.min($i,Math.max(1,Math.round(Oi??1))):0,De=t?.charging??n("charging")==="on",pt=n("needs_charge")==="on",He=$?"running":h?"on":"off",Q=$?(b||(t?.setpoint_rpm??K(n("percussions"))))??void 0:void 0,mt=$?t?.force??void 0:void 0,G=[];return He==="running"?G.push({label:Q!==void 0&&!p.includes(Q)?`Running ${Te(Q)} rpm`:`Running speed ${ht}`,tone:"live",icon:"tf:running"}):He==="on"?G.push({label:"On",tone:"info",icon:"tf:on"}):G.push({label:"Off",tone:"neutral",icon:"tf:off"}),De&&G.push({label:"Charging",tone:"positive",icon:"mdi:lightning-bolt"}),pt&&!De&&G.push({label:"Needs charge",tone:"warning",icon:"mdi:alert-circle-outline"}),{kind:"ready",title:i.title,phase:He,speed:ht,charging:De,low:pt,battery:a,lastSeen:d,pills:G,percussions:Q,pressure:mt===void 0?void 0:yr(mt,t?.force_full_scale??ki),controls:l&&t&&s.set_speed&&s.motor?_r(t,p,$,Q):void 0,usedToday:K(n("used_today")),lastSession:K(n("last_session")),lastUsed:Ce(n("last_used"))}}function _r(i,e,t,r){let s=i.rpm_min??ot.min,n=i.last_rpm??s;return{rpm:t&&r!==void 0?r:n,running:t,min:s,max:i.rpm_max??ot.max,step:i.rpm_step??ot.step,presets:e,startRpm:n,preset:t&&r!==void 0&&e.includes(r)?e.indexOf(r)+1:void 0}}function $r(i,e){let t=i?.connected&&typeof i.battery=="number"?i.battery:K(e);return t===void 0?void 0:Math.min(100,Math.max(0,Math.round(t)))}var kr=10*6e4,Ar=6e4,Sr=2e3;function lt(i){let e=new Map;for(let t of Object.values(i.entities??{})){if(!t||t.platform!=="therafree")continue;let[r]=t.entity_id.split("."),s=[...vi].sort((l,a)=>le[a].suffix.length-le[l].suffix.length).find(l=>le[l].domain===r&&t.entity_id.endsWith(`_${le[l].suffix}`));if(!s)continue;let n=t.device_id??"",o=e.get(n);o||(o={entry_id:n,title:"Theragun",address:"",model:"",entity_ids:{}},e.set(n,o)),o.entity_ids[s]=t.entity_id}return[...e.values()]}function Er(i,e){if(!e)return i[0];let t=e.trim().toLowerCase();return i.find(r=>r.entry_id===e||r.title.toLowerCase()===t||r.address.toLowerCase()===t)}var Le=class{constructor(e={}){this.config=L(void 0);this.historyError=!1;this.listeners=new Set;this.active=!1;this.listing=!1;this.liveToken=0;this.historyAt=0;this.historyKey="";this.fetching=!1;this.commandToken=0;this.deps={now:e.now??(()=>Date.now()),settleMs:e.settleMs??Sr}}subscribe(e){return this.listeners.add(e),()=>this.listeners.delete(e)}emit(){for(let e of[...this.listeners])e()}setConfig(e){this.config=L(e),this.sync(),this.emit()}setHass(e){this.hass=e,this.sync(),this.emit()}setActive(e){this.active!==e&&(this.active=e,this.sync(),this.emit())}get device(){return this.devices?Er(this.devices,this.config.device):void 0}get loading(){return this.devices===void 0}get view(){return Si({device:this.device,states:this.hass?.states??{},live:this.live,pending:this.pending?.rpm})}setSpeed(e){let t=this.device?.entity_ids.set_speed;return this.command(e,t?r=>r.callService("number","set_value",{value:e},{entity_id:t}):void 0)}start(){let e=this.device?.entity_ids.motor;return this.command(this.live?.last_rpm??this.live?.rpm_min??1750,e?t=>t.callService("switch","turn_on",{},{entity_id:e}):void 0)}stop(){let e=this.device?.entity_ids.motor;return this.command(0,e?t=>t.callService("switch","turn_off",{},{entity_id:e}):void 0)}async command(e,t){let r=this.hass;if(!r||!t)return;let s=++this.commandToken;clearTimeout(this.settleTimer),this.pending={rpm:e,token:s,acknowledged:!1},this.emit();try{await t(r),this.pending?.token===s&&(this.pending.acknowledged=!0,this.settleTimer=setTimeout(()=>this.settle(s),this.deps.settleMs))}catch(n){this.pending?.token===s&&this.settle(s),this.onError?.(Tr(n))}}settle(e){this.pending?.token===e&&(clearTimeout(this.settleTimer),this.pending=void 0,this.emit())}dispose(){this.active=!1,this.stopSubscription(),this.listeners.clear()}sync(){if(!this.hass)return;if(!this.active){this.stopSubscription();return}this.devices===void 0&&!this.listing&&this.loadList();let e=this.device;e&&(this.liveFor!==e.entry_id&&(this.stopSubscription(),e.entry_id&&this.startSubscription(e.entry_id)),this.config.show_history!==!1&&this.loadHistory(e))}async loadList(){let e=this.hass;if(e){this.listing=!0;try{this.devices=await e.callWS({type:Se})}catch{this.devices=lt(e)}finally{this.listing=!1}this.sync(),this.emit()}}async startSubscription(e){let t=this.hass;if(!t?.connection)return;let r=++this.liveToken;this.liveFor=e;try{let s=await t.connection.subscribeMessage(n=>{r===this.liveToken&&(this.live=n,this.pending?.acknowledged&&this.settle(this.pending.token),this.emit())},{type:bi,entry_id:e});r!==this.liveToken?await s():this.stopLive=s}catch{r===this.liveToken&&(this.liveFor=void 0)}}stopSubscription(){this.liveToken++;let e=this.stopLive;this.stopLive=void 0,this.liveFor=void 0,this.live=void 0,clearTimeout(this.settleTimer),this.pending=void 0,e&&Promise.resolve(e()).catch(()=>{})}async loadHistory(e){let t=e.entity_ids.running,r=this.hass;if(!t||!r||this.fetching)return;let s=this.deps.now(),n=r.states[t]?.last_changed??"",o=s-this.historyAt;if(!(this.historyFor===e.entry_id)||this.history===void 0||o>kr||n!==this.historyKey&&o>Ar){this.fetching=!0;try{let d=await r.callWS({type:"history/history_during_period",start_time:new Date(rt(s)).toISOString(),end_time:new Date(s).toISOString(),entity_ids:[t],minimal_response:!0,no_attributes:!0,significant_changes_only:!1});this.history=yi(d[t]??[],s),this.historyError=!1}catch{this.historyError=!0}finally{this.historyAt=s,this.historyKey=n,this.historyFor=e.entry_id,this.fetching=!1}this.emit()}}};function Tr(i){return(typeof i=="object"&&i!==null&&"message"in i?String(i.message).trim():"")||"Could not reach the gun. Try again."}var X="M595.5 202L444.3 202C325.4 202 219.7 307.9 219.7 418.5C219.7 508.4 240 555.4 328.4 632.7L414.7 708.3C443 733.1 497.1 801.2 573.9 801.2L617.1 801.2C694.2 801.2 748.2 733.1 776.6 708.3L862.9 632.7C951.2 555.4 971.3 508.4 971.3 418.5C971.3 307.9 865.9 202 747 202Z",Pe="M508 851L683 851C696 869 710 891 723.5 918C723.5 982 671 1040 617 1040L574 1040C520 1040 467.5 982 467.5 918C481 891 495 869 508 851Z",Ei="M536 836H656Q668 836 668 844Q668 852 656 852H536Q524 852 524 844Q524 836 536 836Z",Ti="M572 818H618C626 826 640 833 654 838H537C551 833 564 826 572 818Z",Re={rim:66,mark:{x:595.5,y:432}},Z={x:288,y:278,width:615,height:302,radius:150},I={x:572,y:790,width:45,height:50};var de={x:196,y:186,width:800,height:870};var Cr="M13 2 3 14h7l-1 8 10-12h-7z",Mr=[386,425,463];function Mi(i){let e=s=>`${i.idp??"tf"}-${s}`,t=s=>`url(#${e(s)})`,r=i.phase==="running"?i.speed:0;return u`<svg class="gun" viewBox="${de.x} ${de.y} ${de.width} ${de.height}" preserveAspectRatio="xMidYMid meet"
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
      <mask id=${e("m-face")} maskUnits="userSpaceOnUse" x="150" y="150" width="900" height="720"><path d=${X} fill="#fff" stroke="#000" stroke-width=${Re.rim*2} /></mask>
      <radialGradient id=${e("halo")} cx="50%" cy="50%" r="50%"><stop offset="0" style="stop-color:var(--tf-accent)" stop-opacity=".30" /><stop offset=".6" style="stop-color:var(--tf-accent)" stop-opacity=".10" /><stop offset="1" style="stop-color:var(--tf-accent)" stop-opacity="0" /></radialGradient>
      <radialGradient id=${e("led")} cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff" stop-opacity=".9" /><stop offset="1" stop-color="#fff" stop-opacity="0" /></radialGradient>
      <clipPath id=${e("clip-body")}><path d=${X} /></clipPath>
      <clipPath id=${e("clip-head")}><path d=${Pe} /></clipPath>
    </defs>
    <ellipse class="halo" cx=${595.5} cy="560" rx="440" ry="470" fill=${t("halo")} />
    <g class="plunger">
      <g class="shaft">
        <rect x=${I.x} y=${I.y} width="23" height=${I.height} fill=${t("rodl")} />
        <rect x=${I.x+23} y=${I.y} width=${I.width-23} height=${I.height} style="fill:var(--g-rod)" />
      </g>
      <g class="head">
        <path class="collar" d=${Ti} />
        <path d=${Pe} fill=${t("dome")} />
        <g clip-path=${t("clip-head")}>
          <rect x="460" y="846" width="270" height="200" fill=${t("round")} />
          <path class="head-crease" d="M469 920C520 931 560 921 598 924C640 927 684 931 722 919" />
          <rect x="460" y="846" width="270" height="200" fill=${t("glint")} />
        </g>
        <path class="collar" d=${Ei} />
        <path class="outline" d=${Pe} />
      </g>
    </g>
    <g class="body">
      <path d=${X} fill=${t("rim")} />
      <g clip-path=${t("clip-body")}>
        <rect x="200" y="190" width="790" height="630" fill=${t("chin")} mask=${t("m-face")} />
        <rect class="panel" x=${Z.x} y=${Z.y} width=${Z.width} height=${Z.height} rx=${Z.radius} fill=${t("face")} />
        <path class="rim-light" d=${X} stroke=${t("sheen")} />
        <rect class="face-tint" x="200" y="190" width="790" height="630" mask=${t("m-face")} />
      </g>
      <g class="mark" transform="translate(${Re.mark.x-70} ${Re.mark.y-70}) scale(5.83)">
        <path class="bolt" d=${Cr} />
      </g>
      <path class="outline" d=${X} />
    </g>
    <g class="side">
      <ellipse class="button-glow" cx="972" cy="425" rx="22" ry="62" fill=${t("halo")} />
      <ellipse class="button" cx="972" cy="425" rx="7.5" ry="37" />
      <circle class="button-dot" cx="972" cy="425" r="2" />
      ${Mr.map((s,n)=>T`<g class="led" data-lit=${n<r?"1":"0"}>
          <circle class="led-glow" cx=${948+(n===1?-1:0)} cy=${s} r="13" fill=${t("led")} />
          <circle class="led-dot" cx=${948+(n===1?-1:0)} cy=${s} r="6.2" />
        </g>`)}
    </g>
  </svg>`}var Li=m`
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
`;function Pi(i){let e=t=>T`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">${t}</svg>`;switch(i){case"tf:running":return e(T`<rect x="3.5" y="9" width="3.4" height="6" rx="1.7" fill="currentColor" /><rect x="10.3" y="4" width="3.4" height="16" rx="1.7" fill="currentColor" /><rect x="17.1" y="7" width="3.4" height="10" rx="1.7" fill="currentColor" />`);case"tf:on":return e(T`<circle cx="12" cy="12" r="6.5" fill="currentColor" />`);default:return e(T`<circle cx="12" cy="12" r="6" fill="none" stroke="currentColor" stroke-width="2.6" />`)}}var Lr=3e4,Pr={nodevice:{heading:"No Theragun found",message:"Add the TheraFree integration in Settings, then turn the gun on once so Home Assistant can hear it.",icon:"mdi:bluetooth"},neverseen:{heading:"Waiting for your Theragun",message:"Turn the gun on. It appears here as soon as Home Assistant hears it.",icon:"mdi:bluetooth"},unavailable:{heading:"No data from TheraFree",message:"Home Assistant has no readings for this gun. Check the integration in Settings > Devices.",icon:"mdi:alert-circle-outline"}},dt=class extends y{constructor(){super();this.controller=new Le;this.frame=0;this._tick=0,this.controller.onError=t=>this.dispatchEvent(new CustomEvent("hass-notification",{bubbles:!0,composed:!0,detail:{message:t,duration:6e3}}))}static{this.properties={_tick:{state:!0}}}static{this.styles=[Li,m`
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
      .meter { display: flex; flex-direction: column; gap: 8px; }
      .meter-line { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 10px; }
      .meter-line b { font-size: 1.125rem; font-weight: 600; font-variant-numeric: tabular-nums; }
      .meter-line .word { margin-left: auto; font-size: .9375rem; font-weight: 600; }
      /* Six segments, lit from the left in the colour of the word; no transition, so the meter follows the head's pressure as it happens. */
      .segs { --seg: var(--tf-accent); display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 4px; }
      .segs i { display: block; height: 10px; border-radius: 5px; background: var(--lu-track-off, color-mix(in srgb, var(--primary-text-color) 14%, transparent)); }
      .segs i.on { background: var(--seg); }
      .segs[data-label="Low"] { --seg: color-mix(in srgb, var(--tf-accent) 70%, var(--lu-ink-2, var(--secondary-text-color))); }
      .segs[data-label="Optimal"] { --seg: var(--lu-positive, #3a9a5b); }
      .segs[data-label="High"] { --seg: var(--tf-warm); }
      .meter-line .word[data-label="Optimal"] { color: var(--lu-positive, #3a9a5b); }
      .meter-line .word[data-label="High"] { color: var(--tf-warm); }
      .meter-line .word[data-label="None"], .meter-line .word[data-label="Low"] { color: var(--lu-ink-2, var(--secondary-text-color)); }
      .ctl { display: flex; flex-direction: column; gap: 12px; padding: 12px var(--lu-space-4, 16px) var(--lu-space-4, 16px); border-radius: var(--lu-radius-tile, 14px); background: var(--lu-tile, color-mix(in srgb, var(--primary-text-color) 5%, transparent)); border: 1px solid var(--lu-edge, var(--divider-color)); min-width: 0; }
      .ctl-row { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; min-width: 0; }
      .ctl-row therafree-lu-segmented { flex: 1 1 11rem; }
      .ctl-row therafree-lu-button { flex: 1 1 7rem; }
      .hint { margin: -4px 0 0; }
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
    `]}static getStubConfig(t){return{type:it}}static getConfigElement(){return document.createElement("therafree-card-editor")}setConfig(t){this.controller.setConfig(L(t))}set hass(t){this.controller.setHass(t)}getCardSize(){return 6}getGridOptions(){return{columns:12,rows:6,min_columns:6,min_rows:4}}connectedCallback(){super.connectedCallback(),this.stop=this.controller.subscribe(()=>{this.frame||(this.frame=requestAnimationFrame(()=>{this.frame=0,this.requestUpdate()}))}),this.observer=new IntersectionObserver(t=>this.setVisible(t.at(-1)?.isIntersecting??!1)),this.observer.observe(this)}disconnectedCallback(){super.disconnectedCallback(),this.observer?.disconnect(),this.stop?.(),cancelAnimationFrame(this.frame),this.frame=0,this.setVisible(!1)}setVisible(t){this.controller.setActive(t&&this.isConnected),clearInterval(this.timer),this.timer=void 0,t&&this.isConnected&&(this.timer=setInterval(()=>this._tick++,Lr))}render(){let t=this.controller,r=t.view,s=t.loading?u`<therafree-lu-state kind="loading" variant="text" count="3" heading="Loading your Theragun"></therafree-lu-state>`:r.kind==="ready"?this.facts(r):this.empty(r);return u`<ha-card><therafree-lu-root mode="card"><div class="card ${r.low?"low":""}">
      <div class="head"><h2>${r.title}</h2>${r.pills.length?u`<div class="pills">${r.pills.map(n=>this.pill(n))}</div>`:c}</div>
      <div class="body"><div class="visual">${this.art(r)}</div>${s}</div>
    </div></therafree-lu-root></ha-card>`}pill(t){return u`<span class="pill" data-tone=${t.tone}>${t.icon.startsWith("tf:")?Pi(t.icon):v(t.icon)}${t.label}</span>`}art(t){let{config:r}=this.controller,s=t.kind!=="ready",n=t.speed===3?".3s":t.speed===2?".38s":".5s";return r.image?u`<div class="art" data-dim=${s?"1":"0"} style="--period:${n}"><img class=${t.phase==="running"?"running":""} src=${r.image} alt="" style="object-fit:${r.image_fit??"contain"}" /></div>`:u`<div class="art">${Mi({phase:t.phase,speed:t.speed,charging:t.charging,low:t.low,dim:s})}</div>`}empty(t){let r=Pr[t.kind];return u`<div class="facts"><therafree-lu-state kind="empty" compact heading=${r.heading} message=${r.message} icon=${r.icon}></therafree-lu-state></div>`}facts(t){let r=Date.now(),s=this.controller,n=s.config.show_history!==!1;return u`<div class="facts">
      ${this.battery(t,r)}
      ${t.phase==="running"?this.running(t):c}
      ${t.controls?this.controls(t.controls):t.phase==="off"?u`<p class="quiet hint">Switch the gun on to control it</p>`:c}
      <dl class="rows">
        ${this.row("Today",t.usedToday===void 0?void 0:Ee(t.usedToday))}
        ${this.row("Last session",t.lastSession===void 0?void 0:nt(t.lastSession))}
        ${this.row("Last used",t.lastUsed===void 0?void 0:st(t.lastUsed,r))}
      </dl>
      ${n?this.week(s.history,s.historyError,r):c}
    </div>`}row(t,r){return u`<div class="row"><dt>${t}</dt><dd class=${r===void 0?"none":""}>${r??"No data yet"}</dd></div>`}battery(t,r){if(t.battery===void 0)return u`<div class="battery"><div class="quiet">Battery not reported yet</div></div>`;let s=t.phase==="off"&&t.lastSeen!==void 0;return u`<div class="battery">
      <div class="battery-line"><span class="big">${t.battery}<small>%</small></span>
        ${t.charging?c:s?u`<span class="quiet">As of ${st(t.lastSeen,r)}</span>`:c}</div>
      <div class="bar" role="meter" aria-label="Battery" aria-valuemin="0" aria-valuemax="100" aria-valuenow=${t.battery}><i style="width:${t.battery}%"></i></div>
    </div>`}running(t){return u`<div class="run">
      <div class="run-line"><span class="quiet">Percussions</span><b>${t.percussions===void 0?"Not reported":u`${Te(t.percussions)}<small>per min</small>`}</b></div>
      ${t.pressure===void 0?c:this.pressure(t.pressure)}
    </div>`}pressure(t){let r=`${t.pounds} lb`;return u`<div class="meter">
      <div class="meter-line"><span class="quiet">Pressure</span><b>${r}</b><span class="word" data-label=${t.label}>${t.label}</span></div>
      <div class="segs" data-label=${t.label} role="meter" aria-label="Pressure" aria-valuemin="0" aria-valuemax="100" aria-valuenow=${Math.round(t.percent)} aria-valuetext="${r}, ${t.label}">
        ${Array.from({length:Me},(s,n)=>u`<i class=${n<t.lit?"on":""}></i>`)}
      </div>
    </div>`}controls(t){let r=this.controller,s=t.presets.map((n,o)=>({value:String(n),label:String(o+1),count:n}));return u`<div class="ctl">
      <therafree-lu-slider label="Speed" unit="rpm" min=${t.min} max=${t.max} step=${t.step} .value=${tt(t.rpm)}
        @lu-change=${n=>void r.setSpeed(n.detail.value)}></therafree-lu-slider>
      <div class="ctl-row">
        <therafree-lu-segmented label="Speed preset" .options=${s} .value=${tt(t.preset===void 0?"":String(t.presets[t.preset-1]))}
          @lu-change=${n=>void r.setSpeed(Number(n.detail.value))}></therafree-lu-segmented>
        ${t.running?u`<therafree-lu-button kind="secondary" icon="mdi:stop" label="Stop" @click=${()=>void r.stop()}></therafree-lu-button>`:u`<therafree-lu-button kind="primary" icon="mdi:play" label="Start" @click=${()=>void r.start()}></therafree-lu-button>`}
      </div>
    </div>`}week(t,r,s){if(!t)return u`<div class="week"><h3>Last 7 days</h3>${r?u`<div class="quiet">History is not available right now.</div>`:u`<therafree-lu-state kind="loading" variant="text" count="1" heading="Loading history"></therafree-lu-state>`}</div>`;let n=Math.max(1,...t.map(l=>l.minutes)),o=new Date(s).setHours(0,0,0,0);return u`<div class="week"><h3>Last 7 days</h3><div class="days" role="list">
      ${t.map(l=>{let a=new Date(l.day),d=a.toLocaleDateString(void 0,{weekday:"short"}),h=Math.max(0,Math.round(l.minutes/n*56));return u`<div class="day ${l.day===o?"today":""} ${l.minutes<.5?"zero":""}" role="listitem" aria-label="${a.toLocaleDateString(void 0,{weekday:"long"})}: ${l.minutes<.5?"not used":Ee(Math.round(l.minutes))}">
          <div class="well" title="${d}: ${l.minutes<.5?"not used":Ee(Math.round(l.minutes))}"><i style="height:${l.minutes<.5?3:Math.max(5,h)}px"></i></div><span class="long" aria-hidden="true">${d}</span><span class="short" aria-hidden="true">${a.toLocaleDateString(void 0,{weekday:"narrow"})}</span></div>`})}
    </div></div>`}};customElements.get("therafree-card")||customElements.define("therafree-card",dt);function ct(i,e,t){let r=Math.min(1,t/Math.max(i,e));return{width:Math.max(1,Math.round(i*r)),height:Math.max(1,Math.round(e*r))}}function Ri(i,e,t,r=8){let s=e,n=t,o=-1,l=-1;for(let a=0;a<t;a++)for(let d=0;d<e;d++)i[(a*e+d)*4+3]>r&&(d<s&&(s=d),d>o&&(o=d),a<n&&(n=a),a>l&&(l=a));return o<0?{x:0,y:0,width:e,height:t}:{x:s,y:n,width:o-s+1,height:l-n+1}}function Ii(i){let e=i.indexOf(","),t=e<0?i:i.slice(e+1),r=t.endsWith("==")?2:t.endsWith("=")?1:0;return Math.floor(t.length*3/4)-r}function Di(i){let e=[];for(let t=i;t>=160;t=Math.floor(t*.8))e.push(t);return e}var B=class extends Error{};async function Ir(i){try{return await createImageBitmap(i)}catch{throw new B("That file is not a picture the browser can open.")}}async function Ni(i){let e=await Ir(i);try{let t=ct(e.width,e.height,640),r=document.createElement("canvas");r.width=t.width,r.height=t.height;let s=r.getContext("2d",{willReadFrequently:!0});if(!s)throw new B("This browser cannot draw pictures.");s.drawImage(e,0,0,t.width,t.height);let n=Ri(s.getImageData(0,0,t.width,t.height).data,t.width,t.height),o=e.width/t.width;for(let l of Di(640)){let a=ct(n.width*o,n.height*o,l),d=document.createElement("canvas");d.width=a.width,d.height=a.height;let h=d.getContext("2d");if(!h)break;h.drawImage(e,n.x*o,n.y*o,n.width*o,n.height*o,0,0,a.width,a.height);for(let[p,b]of[["image/webp",.9],["image/webp",.75],["image/png",void 0]]){let x=d.toDataURL(p,b);if(x.startsWith(`data:${p}`)&&Ii(x)<=262144)return x}}throw new B("That picture is too detailed to store. Try a smaller one.")}finally{e.close()}}var ut=class extends y{constructor(){super();this.listing=!1;this._config=L(void 0),this._devices=void 0,this._error="",this._busy=!1}static{this.properties={_config:{state:!0},_devices:{state:!0},_error:{state:!0},_busy:{state:!0}}}static{this.styles=m`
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
  `}setConfig(t){this._config=L(t)}set hass(t){this.hassRef=t,!this._devices&&!this.listing&&this.load(t)}async load(t){this.listing=!0;try{this._devices=await t.callWS({type:Se})}catch{this._devices=lt(t)}finally{this.listing=!1}}change(t){this._config=L({...this._config,...t}),this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:this._config},bubbles:!0,composed:!0}))}async pick(t){let r=t.target,s=r.files?.[0];if(r.value="",!!s){this._busy=!0,this._error="";try{this.change({image:await Ni(s),image_fit:this._config.image_fit??"contain"})}catch(n){this._error=n instanceof B?n.message:"The picture could not be imported."}finally{this._busy=!1}}}render(){let t=this._config,r=this._devices??[],s=r.find(n=>n.entry_id===t.device||n.title===t.device)?.entry_id??t.device??"";return u`<therafree-lu-root mode="card"><div class="form">
      <label class="text">Gun
        <select class="field" .value=${s} @change=${n=>this.change({device:n.target.value})}>
          <option value="">${r.length>1?"First gun":r[0]?.title??"First gun"}</option>
          ${r.map(n=>u`<option value=${n.entry_id} ?selected=${n.entry_id===s}>${n.title}</option>`)}
          ${t.device&&!r.some(n=>n.entry_id===s)?u`<option value=${t.device} selected>${t.device}</option>`:c}
        </select>
        ${r.length===0&&this._devices?u`<small>No Theragun found. Add the TheraFree integration first.</small>`:c}
      </label>
      <div class="group">Picture
        ${t.image?u`<div class="preview"><div class="frame"><img alt="" src=${t.image} style="object-fit:${t.image_fit??"contain"}" /></div><small>Your picture replaces the drawn gun.</small></div>`:u`<small>Optional. Without one the card draws the gun.</small>`}
        <div class="buttons">
          <button class="btn" type="button" ?disabled=${this._busy} @click=${()=>this.renderRoot.querySelector("input[type=file]")?.click()}>${v("mdi:upload")}${this._busy?"Importing\u2026":t.image?"Replace picture":"Import picture"}</button>
          ${t.image?u`<button class="btn" type="button" @click=${()=>this.change({image:""})}>${v("mdi:delete-outline")}Remove</button>`:c}
        </div>
        <input type="file" accept="image/*" hidden @change=${n=>void this.pick(n)} />
        ${this._error?u`<div class="error" role="alert">${this._error}</div>`:c}
      </div>
      ${t.image?u`<div class="group">Picture size
            <div class="seg" role="radiogroup" aria-label="Picture size">
              ${["contain","cover"].map(n=>u`<button type="button" role="radio" aria-checked=${(t.image_fit??"contain")===n?"true":"false"} @click=${()=>this.change({image_fit:n})}>${n==="contain"?"Fit":"Fill"}</button>`)}
            </div>
            <small>Fit shows the whole picture. Fill crops it to cover the frame.</small>
          </div>`:c}
      <div class="switchrow"><span>Last 7 days<small>A bar for each day the gun ran.</small></span>
        <button class="switch" type="button" role="switch" aria-label="Show last 7 days" aria-checked=${t.show_history!==!1?"true":"false"} @click=${()=>this.change({show_history:t.show_history===!1})}></button>
      </div>
    </div></therafree-lu-root>`}};customElements.get("therafree-card-editor")||customElements.define("therafree-card-editor",ut);Oe("therafree",[C,M,R,P,k]);var Ie=window;Ie.customCards=Ie.customCards??[];Ie.customCards.some(i=>i.type==="therafree-card")||Ie.customCards.push({type:"therafree-card",name:"TheraFree",description:"Control and monitor a Theragun: speed, pressure, battery and usage, live while it runs.",preview:!1});

import{$ as o,A,F,H,I as i,J as a,K as e,L as s,M as c,P as l,Q,R,S,St as p,T as m,U as t,V,X,Z,_,a as b,at as x,bt as f,ct as C,et as w,ht as T,j as E,l as D,lt as O,nt as k,ot as h,pt as ee,q as j,tt as M,vt as N,yt as P,z as te}from"./vue-router-B1odeKwV.js";import{t as ne}from"./collections-CbXtDciP.js";import{a as re,i as ie,n as ae,r as oe,t as se}from"./useListState-B1CLICcc.js";import{t as d}from"./PageHeading-BNvzCqUq.js";import{$ as ce,A as le,E as ue,G as de,H as st,J as on,K as dt,M as rt,N as it,S as I,Y,_ as n,a as r,b as at,c as B,d as tn,dt as g,et,ft as ct,ht as z,l as lt,n as ut,nt,o as en,ot,p as nn,pt as U,r as rn,rt as W,s as an,st as G,tt,x as sn,z as cn}from"./admin-DJWf8wyJ.js";import{n as ln,t as un}from"./useConfirm-DjE_a-jy.js";import{t as K}from"./inputtext--HP4mT6N.js";import{a as dn,c as er,i as tr,n as nr,o as rr,r as q,s as ir,t as ar}from"./select-Ry_rfxQo.js";import{n as or,t as sr}from"./useNotify-CW7MRasP.js";import{t as cr}from"./textarea-C2M9cjAW.js";import{t as lr}from"./useBusy-Byrtjhw8.js";import{t as J}from"./FormRow-C6_NOEP5.js";import{t as ur}from"./ImageUrlField-CZIiubji.js";import{t as dr}from"./useEmbeddedList-B-9OuIiZ.js";var ei=e=>`/collections/${encodeURIComponent(e)}/products`,L=(e,t)=>`${ei(e)}/${encodeURIComponent(t)}`,y={get:(e,t)=>D.get(L(e,t)),create:(e,t)=>D.post(ei(e),{product:t}),update:(e,t,n)=>D.put(L(e,t),{product:n}),remove:(e,t)=>D.delete(L(e,t))},ti={upload:(e,t,n)=>D.post(`${L(e,t)}/images/upload`,{image:{url:n}}),makeCover:(e,t,n)=>D.patch(`${L(e,t)}/images/${n}/make_cover`),remove:(e,t,n)=>D.delete(`${L(e,t)}/images/${n}`)},ni=n.extend({name:`chip`,style:`
    .p-chip {
        display: inline-flex;
        align-items: center;
        background: dt('chip.background');
        color: dt('chip.color');
        border-radius: dt('chip.border.radius');
        padding-block: dt('chip.padding.y');
        padding-inline: dt('chip.padding.x');
        gap: dt('chip.gap');
    }

    .p-chip-icon {
        color: dt('chip.icon.color');
        font-size: dt('chip.icon.size');
        width: dt('chip.icon.size');
        height: dt('chip.icon.size');
    }

    .p-chip-image {
        border-radius: 50%;
        width: dt('chip.image.width');
        height: dt('chip.image.height');
        margin-inline-start: calc(-1 * dt('chip.padding.y'));
    }

    .p-chip:has(.p-chip-remove-icon) {
        padding-inline-end: dt('chip.padding.y');
    }

    .p-chip:has(.p-chip-image) {
        padding-block-start: calc(dt('chip.padding.y') / 2);
        padding-block-end: calc(dt('chip.padding.y') / 2);
    }

    .p-chip-remove-icon {
        cursor: pointer;
        font-size: dt('chip.remove.icon.size');
        width: dt('chip.remove.icon.size');
        height: dt('chip.remove.icon.size');
        color: dt('chip.remove.icon.color');
        border-radius: 50%;
        transition:
            outline-color dt('chip.transition.duration'),
            box-shadow dt('chip.transition.duration');
        outline-color: transparent;
    }

    .p-chip-remove-icon:focus-visible {
        box-shadow: dt('chip.remove.icon.focus.ring.shadow');
        outline: dt('chip.remove.icon.focus.ring.width') dt('chip.remove.icon.focus.ring.style') dt('chip.remove.icon.focus.ring.color');
        outline-offset: dt('chip.remove.icon.focus.ring.offset');
    }
`,classes:{root:`p-chip p-component`,image:`p-chip-image`,icon:`p-chip-icon`,label:`p-chip-label`,removeIcon:`p-chip-remove-icon`}}),ri={name:`Chip`,extends:{name:`BaseChip`,extends:nn,props:{label:{type:[String,Number],default:null},icon:{type:String,default:null},image:{type:String,default:null},removable:{type:Boolean,default:!1},removeIcon:{type:String,default:void 0}},style:ni,provide:function(){return{$pcChip:this,$parentInstance:this}}},inheritAttrs:!1,emits:[`remove`],data:function(){return{visible:!0}},methods:{onKeydown:function(e){(e.key===`Enter`||e.key===`Backspace`)&&this.close(e)},close:function(e){this.visible=!1,this.$emit(`remove`,e)}},computed:{dataP:function(){return W({removable:this.removable})}},components:{TimesCircleIcon:ut}},ii=[`aria-label`,`data-p`],ai=[`src`];ri.render=function(e,t,n,r,a,c){return a.visible?(Z(),R(`div`,j({key:0,class:e.cx(`root`),"aria-label":e.label},e.ptmi(`root`),{"data-p":c.dataP}),[o(e.$slots,`default`,{},function(){return[e.image?(Z(),R(`img`,j({key:0,src:e.image},e.ptm(`image`),{class:e.cx(`image`)}),null,16,ai)):e.$slots.icon?(Z(),i(k(e.$slots.icon),j({key:1,class:e.cx(`icon`)},e.ptm(`icon`)),null,16,[`class`])):e.icon?(Z(),R(`span`,j({key:2,class:[e.cx(`icon`),e.icon]},e.ptm(`icon`)),null,16)):s(``,!0),e.label===null?s(``,!0):(Z(),R(`div`,j({key:3,class:e.cx(`label`)},e.ptm(`label`)),p(e.label),17))]}),e.removable?o(e.$slots,`removeicon`,{key:0,removeCallback:c.close,keydownCallback:c.onKeydown},function(){return[(Z(),i(k(e.removeIcon?`span`:`TimesCircleIcon`),j({class:[e.cx(`removeIcon`),e.removeIcon],onClick:c.close,onKeydown:c.onKeydown},e.ptm(`removeIcon`)),null,16,[`class`,`onClick`,`onKeydown`]))]}):s(``,!0)],16,ii)):s(``,!0)};var oi=n.extend({name:`multiselect`,style:`
    .p-multiselect {
        display: inline-flex;
        cursor: pointer;
        position: relative;
        user-select: none;
        background: dt('multiselect.background');
        border: 1px solid dt('multiselect.border.color');
        transition:
            background dt('multiselect.transition.duration'),
            color dt('multiselect.transition.duration'),
            border-color dt('multiselect.transition.duration'),
            outline-color dt('multiselect.transition.duration'),
            box-shadow dt('multiselect.transition.duration');
        border-radius: dt('multiselect.border.radius');
        outline-color: transparent;
        box-shadow: dt('multiselect.shadow');
    }

    .p-multiselect:not(.p-disabled):hover {
        border-color: dt('multiselect.hover.border.color');
    }

    .p-multiselect:not(.p-disabled).p-focus {
        border-color: dt('multiselect.focus.border.color');
        box-shadow: dt('multiselect.focus.ring.shadow');
        outline: dt('multiselect.focus.ring.width') dt('multiselect.focus.ring.style') dt('multiselect.focus.ring.color');
        outline-offset: dt('multiselect.focus.ring.offset');
    }

    .p-multiselect.p-variant-filled {
        background: dt('multiselect.filled.background');
    }

    .p-multiselect.p-variant-filled:not(.p-disabled):hover {
        background: dt('multiselect.filled.hover.background');
    }

    .p-multiselect.p-variant-filled.p-focus {
        background: dt('multiselect.filled.focus.background');
    }

    .p-multiselect.p-invalid {
        border-color: dt('multiselect.invalid.border.color');
    }

    .p-multiselect.p-disabled {
        opacity: 1;
        background: dt('multiselect.disabled.background');
    }

    .p-multiselect-dropdown {
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        background: transparent;
        color: dt('multiselect.dropdown.color');
        width: dt('multiselect.dropdown.width');
        border-start-end-radius: dt('multiselect.border.radius');
        border-end-end-radius: dt('multiselect.border.radius');
    }

    .p-multiselect-clear-icon {
        align-self: center;
        color: dt('multiselect.clear.icon.color');
        inset-inline-end: dt('multiselect.dropdown.width');
    }

    .p-multiselect-label-container {
        overflow: hidden;
        flex: 1 1 auto;
        cursor: pointer;
    }

    .p-multiselect-label {
        white-space: nowrap;
        cursor: pointer;
        overflow: hidden;
        text-overflow: ellipsis;
        padding: dt('multiselect.padding.y') dt('multiselect.padding.x');
        color: dt('multiselect.color');
    }

    .p-multiselect-display-chip .p-multiselect-label {
        display: flex;
        align-items: center;
        gap: calc(dt('multiselect.padding.y') / 2);
    }

    .p-multiselect-label.p-placeholder {
        color: dt('multiselect.placeholder.color');
    }

    .p-multiselect.p-invalid .p-multiselect-label.p-placeholder {
        color: dt('multiselect.invalid.placeholder.color');
    }

    .p-multiselect.p-disabled .p-multiselect-label {
        color: dt('multiselect.disabled.color');
    }

    .p-multiselect-label-empty {
        overflow: hidden;
        visibility: hidden;
    }

    .p-multiselect-overlay {
        position: absolute;
        top: 0;
        left: 0;
        background: dt('multiselect.overlay.background');
        color: dt('multiselect.overlay.color');
        border: 1px solid dt('multiselect.overlay.border.color');
        border-radius: dt('multiselect.overlay.border.radius');
        box-shadow: dt('multiselect.overlay.shadow');
        min-width: 100%;
    }

    .p-multiselect-header {
        display: flex;
        align-items: center;
        padding: dt('multiselect.list.header.padding');
    }

    .p-multiselect-header .p-checkbox {
        margin-inline-end: dt('multiselect.option.gap');
    }

    .p-multiselect-filter-container {
        flex: 1 1 auto;
    }

    .p-multiselect-filter {
        width: 100%;
    }

    .p-multiselect-list-container {
        overflow: auto;
    }

    .p-multiselect-list {
        margin: 0;
        padding: 0;
        list-style-type: none;
        padding: dt('multiselect.list.padding');
        display: flex;
        flex-direction: column;
        gap: dt('multiselect.list.gap');
    }

    .p-multiselect-option {
        cursor: pointer;
        font-weight: normal;
        white-space: nowrap;
        position: relative;
        overflow: hidden;
        display: flex;
        align-items: center;
        gap: dt('multiselect.option.gap');
        padding: dt('multiselect.option.padding');
        border: 0 none;
        color: dt('multiselect.option.color');
        background: transparent;
        transition:
            background dt('multiselect.transition.duration'),
            color dt('multiselect.transition.duration'),
            border-color dt('multiselect.transition.duration'),
            box-shadow dt('multiselect.transition.duration'),
            outline-color dt('multiselect.transition.duration');
        border-radius: dt('multiselect.option.border.radius');
    }

    .p-multiselect-option:not(.p-multiselect-option-selected):not(.p-disabled).p-focus {
        background: dt('multiselect.option.focus.background');
        color: dt('multiselect.option.focus.color');
    }

    .p-multiselect-option:not(.p-multiselect-option-selected):not(.p-disabled):hover {
        background: dt('multiselect.option.focus.background');
        color: dt('multiselect.option.focus.color');
    }

    .p-multiselect-option.p-multiselect-option-selected {
        background: dt('multiselect.option.selected.background');
        color: dt('multiselect.option.selected.color');
    }

    .p-multiselect-option.p-multiselect-option-selected.p-focus {
        background: dt('multiselect.option.selected.focus.background');
        color: dt('multiselect.option.selected.focus.color');
    }

    .p-multiselect-option-group {
        cursor: auto;
        margin: 0;
        padding: dt('multiselect.option.group.padding');
        background: dt('multiselect.option.group.background');
        color: dt('multiselect.option.group.color');
        font-weight: dt('multiselect.option.group.font.weight');
    }

    .p-multiselect-empty-message {
        padding: dt('multiselect.empty.message.padding');
    }

    .p-multiselect-label .p-chip {
        padding-block-start: calc(dt('multiselect.padding.y') / 2);
        padding-block-end: calc(dt('multiselect.padding.y') / 2);
        border-radius: dt('multiselect.chip.border.radius');
    }

    .p-multiselect-label:has(.p-chip) {
        padding: calc(dt('multiselect.padding.y') / 2) calc(dt('multiselect.padding.x') / 2);
    }

    .p-multiselect-fluid {
        display: flex;
        width: 100%;
    }

    .p-multiselect-sm .p-multiselect-label {
        font-size: dt('multiselect.sm.font.size');
        padding-block: dt('multiselect.sm.padding.y');
        padding-inline: dt('multiselect.sm.padding.x');
    }

    .p-multiselect-sm .p-multiselect-dropdown .p-icon {
        font-size: dt('multiselect.sm.font.size');
        width: dt('multiselect.sm.font.size');
        height: dt('multiselect.sm.font.size');
    }

    .p-multiselect-lg .p-multiselect-label {
        font-size: dt('multiselect.lg.font.size');
        padding-block: dt('multiselect.lg.padding.y');
        padding-inline: dt('multiselect.lg.padding.x');
    }

    .p-multiselect-lg .p-multiselect-dropdown .p-icon {
        font-size: dt('multiselect.lg.font.size');
        width: dt('multiselect.lg.font.size');
        height: dt('multiselect.lg.font.size');
    }

    .p-floatlabel-in .p-multiselect-filter {
        padding-block-start: dt('multiselect.padding.y');
        padding-block-end: dt('multiselect.padding.y');
    }
`,classes:{root:function(e){var t=e.instance,n=e.props;return[`p-multiselect p-component p-inputwrapper`,{"p-multiselect-display-chip":n.display===`chip`,"p-disabled":n.disabled,"p-invalid":t.$invalid,"p-variant-filled":t.$variant===`filled`,"p-focus":t.focused,"p-inputwrapper-filled":t.$filled,"p-inputwrapper-focus":t.focused||t.overlayVisible,"p-multiselect-open":t.overlayVisible,"p-multiselect-fluid":t.$fluid,"p-multiselect-sm p-inputfield-sm":n.size===`small`,"p-multiselect-lg p-inputfield-lg":n.size===`large`}]},labelContainer:`p-multiselect-label-container`,label:function(e){var t=e.instance,n=e.props;return[`p-multiselect-label`,{"p-placeholder":t.label===n.placeholder,"p-multiselect-label-empty":!n.placeholder&&!t.$filled}]},clearIcon:`p-multiselect-clear-icon`,chipItem:`p-multiselect-chip-item`,pcChip:`p-multiselect-chip`,chipIcon:`p-multiselect-chip-icon`,dropdown:`p-multiselect-dropdown`,loadingIcon:`p-multiselect-loading-icon`,dropdownIcon:`p-multiselect-dropdown-icon`,overlay:`p-multiselect-overlay p-component`,header:`p-multiselect-header`,pcFilterContainer:`p-multiselect-filter-container`,pcFilter:`p-multiselect-filter`,listContainer:`p-multiselect-list-container`,list:`p-multiselect-list`,optionGroup:`p-multiselect-option-group`,option:function(e){var t=e.instance,n=e.option,r=e.index,i=e.getItemOptions,a=e.props;return[`p-multiselect-option`,{"p-multiselect-option-selected":t.isSelected(n)&&a.highlightOnSelect,"p-focus":t.focusedOptionIndex===t.getOptionIndex(r,i),"p-disabled":t.isOptionDisabled(n)}]},emptyMessage:`p-multiselect-empty-message`},inlineStyles:{root:function(e){return{position:e.props.appendTo===`self`?`relative`:void 0}}}});function v(e){"@babel/helpers - typeof";return v=typeof Symbol==`function`&&typeof Symbol.iterator==`symbol`?function(e){return typeof e}:function(e){return e&&typeof Symbol==`function`&&e.constructor===Symbol&&e!==Symbol.prototype?`symbol`:typeof e},v(e)}function si(e,t){var n=Object.keys(e);if(Object.getOwnPropertySymbols){var r=Object.getOwnPropertySymbols(e);t&&(r=r.filter(function(t){return Object.getOwnPropertyDescriptor(e,t).enumerable})),n.push.apply(n,r)}return n}function ci(e){for(var t=1;t<arguments.length;t++){var n=arguments[t]==null?{}:arguments[t];t%2?si(Object(n),!0).forEach(function(t){u(e,t,n[t])}):Object.getOwnPropertyDescriptors?Object.defineProperties(e,Object.getOwnPropertyDescriptors(n)):si(Object(n)).forEach(function(t){Object.defineProperty(e,t,Object.getOwnPropertyDescriptor(n,t))})}return e}function u(e,t,n){return(t=function(e){var t=function(e,t){if(v(e)!=`object`||!e)return e;var n=e[Symbol.toPrimitive];if(n!==void 0){var r=n.call(e,t);if(v(r)!=`object`)return r;throw TypeError(`@@toPrimitive must return a primitive value.`)}return String(e)}(e,`string`);return v(t)==`symbol`?t:t+``}(t))in e?Object.defineProperty(e,t,{value:n,enumerable:!0,configurable:!0,writable:!0}):e[t]=n,e}function li(e){return function(e){if(Array.isArray(e))return ui(e)}(e)||function(e){if(typeof Symbol<`u`&&e[Symbol.iterator]!=null||e[`@@iterator`]!=null)return Array.from(e)}(e)||function(e,t){if(e){if(typeof e==`string`)return ui(e,t);var n={}.toString.call(e).slice(8,-1);return n===`Object`&&e.constructor&&(n=e.constructor.name),n===`Map`||n===`Set`?Array.from(e):n===`Arguments`||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)?ui(e,t):void 0}}(e)||function(){throw TypeError(`Invalid attempt to spread non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}()}function ui(e,t){(t==null||t>e.length)&&(t=e.length);for(var n=0,r=Array(t);n<t;n++)r[n]=e[n];return r}var di={name:`MultiSelect`,extends:{name:`BaseMultiSelect`,extends:or,props:{options:Array,optionLabel:null,optionValue:null,optionDisabled:null,optionGroupLabel:null,optionGroupChildren:null,scrollHeight:{type:String,default:`14rem`},placeholder:String,inputId:{type:String,default:null},panelClass:{type:String,default:null},panelStyle:{type:null,default:null},overlayClass:{type:String,default:null},overlayStyle:{type:null,default:null},dataKey:null,showClear:{type:Boolean,default:!1},clearIcon:{type:String,default:void 0},resetFilterOnClear:{type:Boolean,default:!1},filter:Boolean,filterPlaceholder:String,filterLocale:String,filterMatchMode:{type:String,default:`contains`},filterFields:{type:Array,default:null},appendTo:{type:[String,Object],default:`body`},display:{type:String,default:`comma`},selectedItemsLabel:{type:String,default:null},maxSelectedLabels:{type:Number,default:null},selectionLimit:{type:Number,default:null},showToggleAll:{type:Boolean,default:!0},loading:{type:Boolean,default:!1},checkboxIcon:{type:String,default:void 0},dropdownIcon:{type:String,default:void 0},filterIcon:{type:String,default:void 0},loadingIcon:{type:String,default:void 0},removeTokenIcon:{type:String,default:void 0},chipIcon:{type:String,default:void 0},selectAll:{type:Boolean,default:null},resetFilterOnHide:{type:Boolean,default:!1},virtualScrollerOptions:{type:Object,default:null},autoOptionFocus:{type:Boolean,default:!1},autoFilterFocus:{type:Boolean,default:!1},focusOnHover:{type:Boolean,default:!0},highlightOnSelect:{type:Boolean,default:!1},filterMessage:{type:String,default:null},selectionMessage:{type:String,default:null},emptySelectionMessage:{type:String,default:null},emptyFilterMessage:{type:String,default:null},emptyMessage:{type:String,default:null},tabindex:{type:Number,default:0},ariaLabel:{type:String,default:null},ariaLabelledby:{type:String,default:null}},style:oi,provide:function(){return{$pcMultiSelect:this,$parentInstance:this}}},inheritAttrs:!1,emits:[`change`,`focus`,`blur`,`before-show`,`before-hide`,`show`,`hide`,`filter`,`selectall-change`],inject:{$pcFluid:{default:null}},outsideClickListener:null,scrollHandler:null,resizeListener:null,overlay:null,list:null,virtualScroller:null,startRangeIndex:-1,searchTimeout:null,searchValue:``,selectOnFocus:!1,data:function(){return{clicked:!1,focused:!1,focusedOptionIndex:-1,filterValue:null,overlayVisible:!1}},watch:{options:function(){this.autoUpdateModel()}},mounted:function(){this.autoUpdateModel()},beforeUnmount:function(){this.unbindOutsideClickListener(),this.unbindResizeListener(),this.scrollHandler&&=(this.scrollHandler.destroy(),null),this.overlay&&=(I.clear(this.overlay),null)},methods:{getOptionIndex:function(e,t){return this.virtualScrollerDisabled?e:t&&t(e).index},getOptionLabel:function(e){return this.optionLabel?U(e,this.optionLabel):e},getOptionValue:function(e){return this.optionValue?U(e,this.optionValue):e},getOptionRenderKey:function(e,t){return this.dataKey?U(e,this.dataKey):this.getOptionLabel(e)+`_${t}`},getHeaderCheckboxPTOptions:function(e){return this.ptm(e,{context:{selected:this.allSelected}})},getCheckboxPTOptions:function(e,t,n,r){return this.ptm(r,{context:{selected:this.isSelected(e),focused:this.focusedOptionIndex===this.getOptionIndex(n,t),disabled:this.isOptionDisabled(e)}})},isOptionDisabled:function(e){return this.maxSelectionLimitReached&&!this.isSelected(e)?!0:this.optionDisabled?U(e,this.optionDisabled):!1},isOptionGroup:function(e){return!!(this.optionGroupLabel&&e.optionGroup&&e.group)},getOptionGroupLabel:function(e){return U(e,this.optionGroupLabel)},getOptionGroupChildren:function(e){return U(e,this.optionGroupChildren)},getAriaPosInset:function(e){var t=this;return(this.optionGroupLabel?e-this.visibleOptions.slice(0,e).filter(function(e){return t.isOptionGroup(e)}).length:e)+1},show:function(e){this.$emit(`before-show`),this.overlayVisible=!0,this.focusedOptionIndex=this.focusedOptionIndex===-1?this.autoOptionFocus?this.findFirstFocusedOptionIndex():this.findSelectedOptionIndex():this.focusedOptionIndex,e&&Y(this.$refs.focusInput)},hide:function(e){var t=this,n=function(){t.$emit(`before-hide`),t.overlayVisible=!1,t.clicked=!1,t.focusedOptionIndex=-1,t.searchValue=``,t.resetFilterOnHide&&(t.filterValue=null),e&&Y(t.$refs.focusInput)};setTimeout(function(){n()},0)},onFocus:function(e){this.disabled||(this.focused=!0,this.overlayVisible&&(this.focusedOptionIndex=this.focusedOptionIndex===-1?this.autoOptionFocus?this.findFirstFocusedOptionIndex():this.findSelectedOptionIndex():this.focusedOptionIndex,!this.autoFilterFocus&&this.scrollInView(this.focusedOptionIndex)),this.$emit(`focus`,e))},onBlur:function(e){var t,n;this.clicked=!1,this.focused=!1,this.focusedOptionIndex=-1,this.searchValue=``,this.$emit(`blur`,e),(t=(n=this.formField).onBlur)==null||t.call(n)},onKeyDown:function(e){var t=this;if(this.disabled)e.preventDefault();else{var n=e.metaKey||e.ctrlKey;switch(e.code){case`ArrowDown`:this.onArrowDownKey(e);break;case`ArrowUp`:this.onArrowUpKey(e);break;case`Home`:this.onHomeKey(e);break;case`End`:this.onEndKey(e);break;case`PageDown`:this.onPageDownKey(e);break;case`PageUp`:this.onPageUpKey(e);break;case`Enter`:case`NumpadEnter`:case`Space`:this.onEnterKey(e);break;case`Escape`:this.onEscapeKey(e);break;case`Tab`:this.onTabKey(e);break;case`ShiftLeft`:case`ShiftRight`:this.onShiftKey(e);break;default:if(e.code===`KeyA`&&n){var r=this.visibleOptions.filter(function(e){return t.isValidOption(e)}).map(function(e){return t.getOptionValue(e)});this.updateModel(e,r),e.preventDefault();break}!n&&ot(e.key)&&(!this.overlayVisible&&this.show(),this.searchOptions(e),e.preventDefault())}this.clicked=!1}},onContainerClick:function(e){this.disabled||this.loading||e.target.tagName===`INPUT`||e.target.getAttribute(`data-pc-section`)===`clearicon`||e.target.closest(`[data-pc-section="clearicon"]`)||(this.overlay&&this.overlay.contains(e.target)||(this.overlayVisible?this.hide(!0):this.show(!0)),this.clicked=!0)},onClearClick:function(e){this.updateModel(e,[]),this.resetFilterOnClear&&(this.filterValue=null)},onFirstHiddenFocus:function(e){var t=e.relatedTarget===this.$refs.focusInput?tt(this.overlay,`:not([data-p-hidden-focusable="true"])`):this.$refs.focusInput;Y(t)},onLastHiddenFocus:function(e){var t=e.relatedTarget===this.$refs.focusInput?it(this.overlay,`:not([data-p-hidden-focusable="true"])`):this.$refs.focusInput;Y(t)},onOptionSelect:function(e,t){var n=this,r=arguments.length>2&&arguments[2]!==void 0?arguments[2]:-1,i=arguments.length>3&&arguments[3]!==void 0&&arguments[3];if(!(this.disabled||this.isOptionDisabled(t))){var a=this.isSelected(t),o=null;o=a?this.d_value.filter(function(e){return!g(e,n.getOptionValue(t),n.equalityKey)}):[].concat(li(this.d_value||[]),[this.getOptionValue(t)]),this.updateModel(e,o),r!==-1&&(this.focusedOptionIndex=r),i&&Y(this.$refs.focusInput)}},onOptionMouseMove:function(e,t){this.focusOnHover&&this.changeFocusedOptionIndex(e,t)},onOptionSelectRange:function(e){var t=this,n=arguments.length>1&&arguments[1]!==void 0?arguments[1]:-1,r=arguments.length>2&&arguments[2]!==void 0?arguments[2]:-1;if(n===-1&&(n=this.findNearestSelectedOptionIndex(r,!0)),r===-1&&(r=this.findNearestSelectedOptionIndex(n)),n!==-1&&r!==-1){var i=Math.min(n,r),a=Math.max(n,r),o=this.visibleOptions.slice(i,a+1).filter(function(e){return t.isValidOption(e)}).map(function(e){return t.getOptionValue(e)});this.updateModel(e,o)}},onFilterChange:function(e){var t=e.target.value;this.filterValue=t,this.focusedOptionIndex=-1,this.$emit(`filter`,{originalEvent:e,value:t}),!this.virtualScrollerDisabled&&this.virtualScroller.scrollToIndex(0)},onFilterKeyDown:function(e){switch(e.code){case`ArrowDown`:this.onArrowDownKey(e);break;case`ArrowUp`:this.onArrowUpKey(e,!0);break;case`ArrowLeft`:case`ArrowRight`:this.onArrowLeftKey(e,!0);break;case`Home`:this.onHomeKey(e,!0);break;case`End`:this.onEndKey(e,!0);break;case`Enter`:case`NumpadEnter`:this.onEnterKey(e);break;case`Escape`:this.onEscapeKey(e);break;case`Tab`:this.onTabKey(e,!0)}},onFilterBlur:function(){this.focusedOptionIndex=-1},onFilterUpdated:function(){this.overlayVisible&&this.alignOverlay()},onOverlayClick:function(e){q.emit(`overlay-click`,{originalEvent:e,target:this.$el})},onOverlayKeyDown:function(e){e.code===`Escape`&&this.onEscapeKey(e)},onArrowDownKey:function(e){if(!this.overlayVisible)this.show();else{var t=this.focusedOptionIndex===-1?this.clicked?this.findFirstOptionIndex():this.findFirstFocusedOptionIndex():this.findNextOptionIndex(this.focusedOptionIndex);e.shiftKey&&this.onOptionSelectRange(e,this.startRangeIndex,t),this.changeFocusedOptionIndex(e,t)}e.preventDefault()},onArrowUpKey:function(e){var t=arguments.length>1&&arguments[1]!==void 0&&arguments[1];if(e.altKey&&!t)this.focusedOptionIndex!==-1&&this.onOptionSelect(e,this.visibleOptions[this.focusedOptionIndex]),this.overlayVisible&&this.hide(),e.preventDefault();else{var n=this.focusedOptionIndex===-1?this.clicked?this.findLastOptionIndex():this.findLastFocusedOptionIndex():this.findPrevOptionIndex(this.focusedOptionIndex);e.shiftKey&&this.onOptionSelectRange(e,n,this.startRangeIndex),this.changeFocusedOptionIndex(e,n),!this.overlayVisible&&this.show(),e.preventDefault()}},onArrowLeftKey:function(e){arguments.length>1&&arguments[1]!==void 0&&arguments[1]&&(this.focusedOptionIndex=-1)},onHomeKey:function(e){if(arguments.length>1&&arguments[1]!==void 0&&arguments[1]){var t=e.currentTarget;e.shiftKey?t.setSelectionRange(0,e.target.selectionStart):(t.setSelectionRange(0,0),this.focusedOptionIndex=-1)}else{var n=e.metaKey||e.ctrlKey,r=this.findFirstOptionIndex();e.shiftKey&&n&&this.onOptionSelectRange(e,r,this.startRangeIndex),this.changeFocusedOptionIndex(e,r),!this.overlayVisible&&this.show()}e.preventDefault()},onEndKey:function(e){if(arguments.length>1&&arguments[1]!==void 0&&arguments[1]){var t=e.currentTarget;if(e.shiftKey)t.setSelectionRange(e.target.selectionStart,t.value.length);else{var n=t.value.length;t.setSelectionRange(n,n),this.focusedOptionIndex=-1}}else{var r=e.metaKey||e.ctrlKey,i=this.findLastOptionIndex();e.shiftKey&&r&&this.onOptionSelectRange(e,this.startRangeIndex,i),this.changeFocusedOptionIndex(e,i),!this.overlayVisible&&this.show()}e.preventDefault()},onPageUpKey:function(e){this.scrollInView(0),e.preventDefault()},onPageDownKey:function(e){this.scrollInView(this.visibleOptions.length-1),e.preventDefault()},onEnterKey:function(e){this.overlayVisible?this.focusedOptionIndex!==-1&&(e.shiftKey?this.onOptionSelectRange(e,this.focusedOptionIndex):this.onOptionSelect(e,this.visibleOptions[this.focusedOptionIndex])):(this.focusedOptionIndex=-1,this.onArrowDownKey(e)),e.preventDefault()},onEscapeKey:function(e){this.overlayVisible&&(this.hide(!0),e.stopPropagation()),e.preventDefault()},onTabKey:function(e){arguments.length>1&&arguments[1]!==void 0&&arguments[1]||(this.overlayVisible&&this.hasFocusableElements()?(Y(e.shiftKey?this.$refs.lastHiddenFocusableElementOnOverlay:this.$refs.firstHiddenFocusableElementOnOverlay),e.preventDefault()):(this.focusedOptionIndex!==-1&&this.onOptionSelect(e,this.visibleOptions[this.focusedOptionIndex]),this.overlayVisible&&this.hide(this.filter)))},onShiftKey:function(){this.startRangeIndex=this.focusedOptionIndex},onOverlayEnter:function(e){I.set(`overlay`,e,this.$primevue.config.zIndex.overlay),cn(e,{position:`absolute`,top:`0`}),this.alignOverlay(),this.scrollInView(),this.autoFilterFocus&&Y(this.$refs.filterInput.$el),this.autoUpdateModel(),this.$attrSelector&&e.setAttribute(this.$attrSelector,``)},onOverlayAfterEnter:function(){this.bindOutsideClickListener(),this.bindScrollListener(),this.bindResizeListener(),this.$emit(`show`)},onOverlayLeave:function(e){e.style.pointerEvents=`none`,this.unbindOutsideClickListener(),this.unbindScrollListener(),this.unbindResizeListener(),this.$emit(`hide`),this.overlay=null},onOverlayAfterLeave:function(e){I.clear(e)},alignOverlay:function(){this.appendTo===`self`?le(this.overlay,this.$el):(this.overlay.style.minWidth=et(this.$el)+`px`,ue(this.overlay,this.$el))},bindOutsideClickListener:function(){var e=this;this.outsideClickListener||(this.outsideClickListener=function(t){e.overlayVisible&&e.isOutsideClicked(t)&&e.hide()},document.addEventListener(`click`,this.outsideClickListener,!0))},unbindOutsideClickListener:function(){this.outsideClickListener&&=(document.removeEventListener(`click`,this.outsideClickListener,!0),null)},bindScrollListener:function(){var e=this;this.scrollHandler||=new er(this.$refs.container,function(){e.overlayVisible&&e.hide()}),this.scrollHandler.bindScrollListener()},unbindScrollListener:function(){this.scrollHandler&&this.scrollHandler.unbindScrollListener()},bindResizeListener:function(){var e=this;this.resizeListener||(this.resizeListener=function(){e.overlayVisible&&!de()&&e.hide()},window.addEventListener(`resize`,this.resizeListener))},unbindResizeListener:function(){this.resizeListener&&=(window.removeEventListener(`resize`,this.resizeListener),null)},isOutsideClicked:function(e){return!(this.$el.isSameNode(e.target)||this.$el.contains(e.target)||this.overlay&&this.overlay.contains(e.target))},getLabelByValue:function(e){var t=this,n=(this.optionGroupLabel?this.flatOptions(this.options):this.options||[]).find(function(n){return!t.isOptionGroup(n)&&g(t.getOptionValue(n),e,t.equalityKey)});return this.getOptionLabel(n)},getSelectedItemsLabel:function(){var e=/{(.*?)}/,t=this.selectedItemsLabel||this.$primevue.config.locale.selectionMessage;return e.test(t)?t.replace(t.match(e)[0],this.d_value.length+``):t},onToggleAll:function(e){var t=this;if(this.selectAll!==null)this.$emit(`selectall-change`,{originalEvent:e,checked:!this.allSelected});else{var n=this.allSelected?[]:this.visibleOptions.filter(function(e){return t.isValidOption(e)}).map(function(e){return t.getOptionValue(e)});this.updateModel(e,n)}},removeOption:function(e,t){var n=this;e.stopPropagation();var r=this.d_value.filter(function(e){return!g(e,t,n.equalityKey)});this.updateModel(e,r)},clearFilter:function(){this.filterValue=null},hasFocusableElements:function(){return on(this.overlay,`:not([data-p-hidden-focusable="true"])`).length>0},isOptionMatched:function(e){return this.isValidOption(e)&&typeof this.getOptionLabel(e)==`string`&&this.getOptionLabel(e)?.toLocaleLowerCase(this.filterLocale).startsWith(this.searchValue.toLocaleLowerCase(this.filterLocale))},isValidOption:function(e){return z(e)&&!(this.isOptionDisabled(e)||this.isOptionGroup(e))},isValidSelectedOption:function(e){return this.isValidOption(e)&&this.isSelected(e)},isEquals:function(e,t){return g(e,t,this.equalityKey)},isSelected:function(e){var t=this,n=this.getOptionValue(e);return(this.d_value||[]).some(function(e){return t.isEquals(e,n)})},findFirstOptionIndex:function(){var e=this;return this.visibleOptions.findIndex(function(t){return e.isValidOption(t)})},findLastOptionIndex:function(){var e=this;return G(this.visibleOptions,function(t){return e.isValidOption(t)})},findNextOptionIndex:function(e){var t=this,n=e<this.visibleOptions.length-1?this.visibleOptions.slice(e+1).findIndex(function(e){return t.isValidOption(e)}):-1;return n>-1?n+e+1:e},findPrevOptionIndex:function(e){var t=this,n=e>0?G(this.visibleOptions.slice(0,e),function(e){return t.isValidOption(e)}):-1;return n>-1?n:e},findSelectedOptionIndex:function(){var e=this;if(this.$filled){for(var t=function(){var t=e.d_value[r],n=e.visibleOptions.findIndex(function(n){return e.isValidSelectedOption(n)&&e.isEquals(t,e.getOptionValue(n))});if(n>-1)return{v:n}},n,r=this.d_value.length-1;r>=0;r--)if(n=t())return n.v}return-1},findFirstSelectedOptionIndex:function(){var e=this;return this.$filled?this.visibleOptions.findIndex(function(t){return e.isValidSelectedOption(t)}):-1},findLastSelectedOptionIndex:function(){var e=this;return this.$filled?G(this.visibleOptions,function(t){return e.isValidSelectedOption(t)}):-1},findNextSelectedOptionIndex:function(e){var t=this,n=this.$filled&&e<this.visibleOptions.length-1?this.visibleOptions.slice(e+1).findIndex(function(e){return t.isValidSelectedOption(e)}):-1;return n>-1?n+e+1:-1},findPrevSelectedOptionIndex:function(e){var t=this,n=this.$filled&&e>0?G(this.visibleOptions.slice(0,e),function(e){return t.isValidSelectedOption(e)}):-1;return n>-1?n:-1},findNearestSelectedOptionIndex:function(e){var t=arguments.length>1&&arguments[1]!==void 0&&arguments[1],n=-1;return this.$filled&&(t?(n=this.findPrevSelectedOptionIndex(e),n=n===-1?this.findNextSelectedOptionIndex(e):n):(n=this.findNextSelectedOptionIndex(e),n=n===-1?this.findPrevSelectedOptionIndex(e):n)),n>-1?n:e},findFirstFocusedOptionIndex:function(){var e=this.findFirstSelectedOptionIndex();return e<0?this.findFirstOptionIndex():e},findLastFocusedOptionIndex:function(){var e=this.findSelectedOptionIndex();return e<0?this.findLastOptionIndex():e},searchOptions:function(e){var t=this;this.searchValue=(this.searchValue||``)+e.key;var n=-1;z(this.searchValue)&&(this.focusedOptionIndex===-1?n=this.visibleOptions.findIndex(function(e){return t.isOptionMatched(e)}):(n=this.visibleOptions.slice(this.focusedOptionIndex).findIndex(function(e){return t.isOptionMatched(e)}),n=n===-1?this.visibleOptions.slice(0,this.focusedOptionIndex).findIndex(function(e){return t.isOptionMatched(e)}):n+this.focusedOptionIndex),n===-1&&this.focusedOptionIndex===-1&&(n=this.findFirstFocusedOptionIndex()),n!==-1&&this.changeFocusedOptionIndex(e,n)),this.searchTimeout&&clearTimeout(this.searchTimeout),this.searchTimeout=setTimeout(function(){t.searchValue=``,t.searchTimeout=null},500)},changeFocusedOptionIndex:function(e,t){this.focusedOptionIndex!==t&&(this.focusedOptionIndex=t,this.scrollInView(),this.selectOnFocus&&this.onOptionSelect(e,this.visibleOptions[t]))},scrollInView:function(){var e=this,t=arguments.length>0&&arguments[0]!==void 0?arguments[0]:-1;this.$nextTick(function(){var n=t===-1?e.focusedOptionId:`${e.$id}_${t}`,r=nt(e.list,`li[id="${n}"]`);r?r.scrollIntoView&&r.scrollIntoView({block:`nearest`,inline:`nearest`}):e.virtualScrollerDisabled||e.virtualScroller&&e.virtualScroller.scrollToIndex(t===-1?e.focusedOptionIndex:t)})},autoUpdateModel:function(){if(this.autoOptionFocus&&(this.focusedOptionIndex=this.findFirstFocusedOptionIndex()),this.selectOnFocus&&this.autoOptionFocus&&!this.$filled){var e=this.getOptionValue(this.visibleOptions[this.focusedOptionIndex]);this.updateModel(null,[e])}},updateModel:function(e,t){this.writeValue(t,e),this.$emit(`change`,{originalEvent:e,value:t})},flatOptions:function(e){var t=this;return(e||[]).reduce(function(e,n,r){var i=t.getOptionGroupChildren(n);return i&&Array.isArray(i)?(e.push({optionGroup:n,group:!0,index:r}),i.forEach(function(t){return e.push(t)})):e.push(n),e},[])},overlayRef:function(e){this.overlay=e},listRef:function(e,t){this.list=e,t&&t(e)},virtualScrollerRef:function(e){this.virtualScroller=e}},computed:{visibleOptions:function(){var e=this,t=this.optionGroupLabel?this.flatOptions(this.options):this.options||[];if(this.filterValue){var n=at.filter(t,this.searchFields,this.filterValue,this.filterMatchMode,this.filterLocale);if(this.optionGroupLabel){var r=this.options||[],i=[];return r.forEach(function(t){var r=e.getOptionGroupChildren(t).filter(function(e){return n.includes(e)});r.length>0&&i.push(ci(ci({},t),{},u({},typeof e.optionGroupChildren==`string`?e.optionGroupChildren:`items`,li(r))))}),this.flatOptions(i)}return n}return t},label:function(){var e;if(this.d_value&&this.d_value.length){if(this.loading&&(!this.options||this.options.length===0))e=this.placeholder;else if(z(this.maxSelectedLabels)&&this.d_value.length>this.maxSelectedLabels)return this.getSelectedItemsLabel();else{e=``;for(var t=0;t<this.d_value.length;t++)t!==0&&(e+=`, `),e+=this.getLabelByValue(this.d_value[t])}}else e=this.placeholder;return e},chipSelectedItems:function(){return z(this.maxSelectedLabels)&&this.d_value&&this.d_value.length>this.maxSelectedLabels},allSelected:function(){var e=this;return this.selectAll===null?z(this.visibleOptions)&&this.visibleOptions.every(function(t){return e.isOptionGroup(t)||e.isOptionDisabled(t)||e.isSelected(t)}):this.selectAll},hasSelectedOption:function(){return this.$filled},equalityKey:function(){return this.optionValue?null:this.dataKey},searchFields:function(){return this.filterFields||[this.optionLabel]},maxSelectionLimitReached:function(){return this.selectionLimit&&this.d_value&&this.d_value.length===this.selectionLimit},filterResultMessageText:function(){return z(this.visibleOptions)?this.filterMessageText.replaceAll(`{0}`,this.visibleOptions.length):this.emptyFilterMessageText},filterMessageText:function(){return this.filterMessage||this.$primevue.config.locale.searchMessage||``},emptyFilterMessageText:function(){return this.emptyFilterMessage||this.$primevue.config.locale.emptySearchMessage||this.$primevue.config.locale.emptyFilterMessage||``},emptyMessageText:function(){return this.emptyMessage||this.$primevue.config.locale.emptyMessage||``},selectionMessageText:function(){return this.selectionMessage||this.$primevue.config.locale.selectionMessage||``},emptySelectionMessageText:function(){return this.emptySelectionMessage||this.$primevue.config.locale.emptySelectionMessage||``},selectedMessageText:function(){return this.$filled?this.selectionMessageText.replaceAll(`{0}`,this.d_value.length):this.emptySelectionMessageText},focusedOptionId:function(){return this.focusedOptionIndex===-1?null:`${this.$id}_${this.focusedOptionIndex}`},ariaSetSize:function(){var e=this;return this.visibleOptions.filter(function(t){return!e.isOptionGroup(t)}).length},toggleAllAriaLabel:function(){return this.$primevue.config.locale.aria?this.$primevue.config.locale.aria[this.allSelected?`selectAll`:`unselectAll`]:void 0},listAriaLabel:function(){return this.$primevue.config.locale.aria?this.$primevue.config.locale.aria.listLabel:void 0},virtualScrollerDisabled:function(){return!this.virtualScrollerOptions},hasFluid:function(){return ct(this.fluid)?!!this.$pcFluid:this.fluid},isClearIconVisible:function(){return this.showClear&&this.d_value&&this.d_value.length&&this.d_value!=null&&z(this.options)&&!this.disabled&&!this.loading},containerDataP:function(){return W(u({invalid:this.$invalid,disabled:this.disabled,focus:this.focused,fluid:this.$fluid,filled:this.$variant===`filled`},this.size,this.size))},labelDataP:function(){return W(u(u(u({placeholder:this.label===this.placeholder,clearable:this.showClear,disabled:this.disabled},this.size,this.size),`has-chip`,this.display===`chip`&&this.d_value&&this.d_value.length&&(!this.maxSelectedLabels||this.d_value.length<=this.maxSelectedLabels)),`empty`,!this.placeholder&&!this.$filled))},dropdownIconDataP:function(){return W(u({},this.size,this.size))},overlayDataP:function(){return W(u({},`portal-`+this.appendTo,`portal-`+this.appendTo))}},directives:{ripple:lt},components:{InputText:K,Checkbox:ln,VirtualScroller:nr,Portal:r,Chip:ri,IconField:dn,InputIcon:tr,TimesIcon:an,SearchIcon:rr,ChevronDownIcon:ir,SpinnerIcon:tn,CheckIcon:rn}};function $(e){"@babel/helpers - typeof";return $=typeof Symbol==`function`&&typeof Symbol.iterator==`symbol`?function(e){return typeof e}:function(e){return e&&typeof Symbol==`function`&&e.constructor===Symbol&&e!==Symbol.prototype?`symbol`:typeof e},$(e)}function ea(e,t,n){return(t=function(e){var t=function(e,t){if($(e)!=`object`||!e)return e;var n=e[Symbol.toPrimitive];if(n!==void 0){var r=n.call(e,t);if($(r)!=`object`)return r;throw TypeError(`@@toPrimitive must return a primitive value.`)}return String(e)}(e,`string`);return $(t)==`symbol`?t:t+``}(t))in e?Object.defineProperty(e,t,{value:n,enumerable:!0,configurable:!0,writable:!0}):e[t]=n,e}var ta=[`data-p`],na=[`id`,`disabled`,`placeholder`,`tabindex`,`aria-label`,`aria-labelledby`,`aria-expanded`,`aria-controls`,`aria-activedescendant`,`aria-invalid`],ra=[`data-p`],ia={key:1},aa=[`data-p`],oa=[`id`,`aria-label`],sa=[`id`],ca=[`id`,`aria-label`,`aria-selected`,`aria-disabled`,`aria-setsize`,`aria-posinset`,`onClick`,`onMousemove`,`data-p-selected`,`data-p-focused`,`data-p-disabled`];di.render=function(e,t,n,r,a,l){var S=w(`Chip`),A=w(`SpinnerIcon`),X=w(`Checkbox`),_=w(`InputText`),b=w(`SearchIcon`),x=w(`InputIcon`),T=w(`IconField`),E=w(`VirtualScroller`),D=w(`Portal`),h=M(`ripple`);return Z(),R(`div`,j({ref:`container`,class:e.cx(`root`),style:e.sx(`root`),onClick:t[7]||=function(){return l.onContainerClick&&l.onContainerClick.apply(l,arguments)},"data-p":l.containerDataP},e.ptmi(`root`)),[F(`div`,j({class:`p-hidden-accessible`},e.ptm(`hiddenInputContainer`),{"data-p-hidden-accessible":!0}),[F(`input`,j({ref:`focusInput`,id:e.inputId,type:`text`,readonly:``,disabled:e.disabled,placeholder:e.placeholder,tabindex:e.disabled?-1:e.tabindex,role:`combobox`,"aria-label":e.ariaLabel,"aria-labelledby":e.ariaLabelledby,"aria-haspopup":`listbox`,"aria-expanded":a.overlayVisible,"aria-controls":a.overlayVisible?e.$id+`_list`:void 0,"aria-activedescendant":a.focused?l.focusedOptionId:void 0,"aria-invalid":e.invalid||void 0,onFocus:t[0]||=function(){return l.onFocus&&l.onFocus.apply(l,arguments)},onBlur:t[1]||=function(){return l.onBlur&&l.onBlur.apply(l,arguments)},onKeydown:t[2]||=function(){return l.onKeyDown&&l.onKeyDown.apply(l,arguments)}},e.ptm(`hiddenInput`)),null,16,na)],16),F(`div`,j({class:e.cx(`labelContainer`)},e.ptm(`labelContainer`)),[F(`div`,j({class:e.cx(`label`),"data-p":l.labelDataP},e.ptm(`label`)),[o(e.$slots,`value`,{value:e.d_value,placeholder:e.placeholder},function(){return[e.display===`comma`?(Z(),R(c,{key:0},[V(p(l.label||`empty`),1)],64)):e.display===`chip`?(Z(),R(c,{key:1},[e.loading&&(!e.options||e.options.length===0)?(Z(),R(c,{key:0},[V(p(e.placeholder||`empty`),1)],64)):l.chipSelectedItems?(Z(),R(`span`,ia,p(l.label),1)):(Z(!0),R(c,{key:2},Q(e.d_value,function(t,n){return Z(),R(`span`,j({key:`chip-${l.getLabelByValue(t)}_${n}`,class:e.cx(`chipItem`)},{ref_for:!0},e.ptm(`chipItem`)),[o(e.$slots,`chip`,{value:t,removeCallback:function(e){return l.removeOption(e,t)}},function(){return[H(S,{class:P(e.cx(`pcChip`)),label:l.getLabelByValue(t),removeIcon:e.chipIcon||e.removeTokenIcon,removable:``,unstyled:e.unstyled,onRemove:function(e){return l.removeOption(e,t)},pt:e.ptm(`pcChip`)},{removeicon:C(function(){return[o(e.$slots,e.$slots.chipicon?`chipicon`:`removetokenicon`,{class:P(e.cx(`chipIcon`)),item:t,removeCallback:function(e){return l.removeOption(e,t)}})]}),_:2},1032,[`class`,`label`,`removeIcon`,`unstyled`,`onRemove`,`pt`])]})],16)}),128)),!e.d_value||e.d_value.length===0?(Z(),R(c,{key:3},[V(p(e.placeholder||`empty`),1)],64)):s(``,!0)],64)):s(``,!0)]})],16,ra)],16),l.isClearIconVisible?o(e.$slots,`clearicon`,{key:0,class:P(e.cx(`clearIcon`)),clearCallback:l.onClearClick},function(){return[(Z(),i(k(e.clearIcon?`i`:`TimesIcon`),j({ref:`clearIcon`,class:[e.cx(`clearIcon`),e.clearIcon],onClick:l.onClearClick},e.ptm(`clearIcon`),{"data-pc-section":`clearicon`}),null,16,[`class`,`onClick`]))]}):s(``,!0),F(`div`,j({class:e.cx(`dropdown`)},e.ptm(`dropdown`)),[e.loading?o(e.$slots,`loadingicon`,{key:0,class:P(e.cx(`loadingIcon`))},function(){return[e.loadingIcon?(Z(),R(`span`,j({key:0,class:[e.cx(`loadingIcon`),`pi-spin`,e.loadingIcon],"aria-hidden":`true`},e.ptm(`loadingIcon`)),null,16)):(Z(),i(A,j({key:1,class:e.cx(`loadingIcon`),spin:``,"aria-hidden":`true`},e.ptm(`loadingIcon`)),null,16,[`class`]))]}):o(e.$slots,`dropdownicon`,{key:1,class:P(e.cx(`dropdownIcon`))},function(){return[(Z(),i(k(e.dropdownIcon?`span`:`ChevronDownIcon`),j({class:[e.cx(`dropdownIcon`),e.dropdownIcon],"aria-hidden":`true`,"data-p":l.dropdownIconDataP},e.ptm(`dropdownIcon`)),null,16,[`class`,`data-p`]))]})],16),H(D,{appendTo:e.appendTo},{default:C(function(){return[H(m,j({name:`p-anchored-overlay`,onEnter:l.onOverlayEnter,onAfterEnter:l.onOverlayAfterEnter,onLeave:l.onOverlayLeave,onAfterLeave:l.onOverlayAfterLeave},e.ptm(`transition`)),{default:C(function(){return[a.overlayVisible?(Z(),R(`div`,j({key:0,ref:l.overlayRef,style:[e.panelStyle,e.overlayStyle],class:[e.cx(`overlay`),e.panelClass,e.overlayClass],onClick:t[5]||=function(){return l.onOverlayClick&&l.onOverlayClick.apply(l,arguments)},onKeydown:t[6]||=function(){return l.onOverlayKeyDown&&l.onOverlayKeyDown.apply(l,arguments)},"data-p":l.overlayDataP},e.ptm(`overlay`)),[F(`span`,j({ref:`firstHiddenFocusableElementOnOverlay`,role:`presentation`,"aria-hidden":`true`,class:`p-hidden-accessible p-hidden-focusable`,tabindex:0,onFocus:t[3]||=function(){return l.onFirstHiddenFocus&&l.onFirstHiddenFocus.apply(l,arguments)}},e.ptm(`hiddenFirstFocusableEl`),{"data-p-hidden-accessible":!0,"data-p-hidden-focusable":!0}),null,16),o(e.$slots,`header`,{value:e.d_value,options:l.visibleOptions}),e.showToggleAll&&e.selectionLimit==null||e.filter?(Z(),R(`div`,j({key:0,class:e.cx(`header`)},e.ptm(`header`)),[e.showToggleAll&&e.selectionLimit==null?(Z(),i(X,{key:0,modelValue:l.allSelected,binary:!0,disabled:e.disabled,variant:e.variant,"aria-label":l.toggleAllAriaLabel,onChange:l.onToggleAll,unstyled:e.unstyled,pt:l.getHeaderCheckboxPTOptions(`pcHeaderCheckbox`),formControl:{novalidate:!0}},{icon:C(function(t){return[e.$slots.headercheckboxicon?(Z(),i(k(e.$slots.headercheckboxicon),{key:0,checked:t.checked,class:P(t.class)},null,8,[`checked`,`class`])):t.checked?(Z(),i(k(e.checkboxIcon?`span`:`CheckIcon`),j({key:1,class:[t.class,ea({},e.checkboxIcon,t.checked)]},l.getHeaderCheckboxPTOptions(`pcHeaderCheckbox.icon`)),null,16,[`class`])):s(``,!0)]}),_:1},8,[`modelValue`,`disabled`,`variant`,`aria-label`,`onChange`,`unstyled`,`pt`])):s(``,!0),e.filter?(Z(),i(T,{key:1,class:P(e.cx(`pcFilterContainer`)),unstyled:e.unstyled,pt:e.ptm(`pcFilterContainer`)},{default:C(function(){return[H(_,{ref:`filterInput`,value:a.filterValue,onVnodeMounted:l.onFilterUpdated,onVnodeUpdated:l.onFilterUpdated,class:P(e.cx(`pcFilter`)),placeholder:e.filterPlaceholder,disabled:e.disabled,variant:e.variant,unstyled:e.unstyled,role:`searchbox`,autocomplete:`off`,"aria-owns":e.$id+`_list`,"aria-activedescendant":l.focusedOptionId,onKeydown:l.onFilterKeyDown,onBlur:l.onFilterBlur,onInput:l.onFilterChange,pt:e.ptm(`pcFilter`),formControl:{novalidate:!0}},null,8,[`value`,`onVnodeMounted`,`onVnodeUpdated`,`class`,`placeholder`,`disabled`,`variant`,`unstyled`,`aria-owns`,`aria-activedescendant`,`onKeydown`,`onBlur`,`onInput`,`pt`]),H(x,{unstyled:e.unstyled,pt:e.ptm(`pcFilterIconContainer`)},{default:C(function(){return[o(e.$slots,`filtericon`,{},function(){return[e.filterIcon?(Z(),R(`span`,j({key:0,class:e.filterIcon},e.ptm(`filterIcon`)),null,16)):(Z(),i(b,f(j({key:1},e.ptm(`filterIcon`))),null,16))]})]}),_:3},8,[`unstyled`,`pt`])]}),_:3},8,[`class`,`unstyled`,`pt`])):s(``,!0),e.filter?(Z(),R(`span`,j({key:2,role:`status`,"aria-live":`polite`,class:`p-hidden-accessible`},e.ptm(`hiddenFilterResult`),{"data-p-hidden-accessible":!0}),p(l.filterResultMessageText),17)):s(``,!0)],16)):s(``,!0),F(`div`,j({class:e.cx(`listContainer`),style:{"max-height":l.virtualScrollerDisabled?e.scrollHeight:``}},e.ptm(`listContainer`)),[H(E,j({ref:l.virtualScrollerRef},e.virtualScrollerOptions,{items:l.visibleOptions,style:{height:e.scrollHeight},tabindex:-1,disabled:l.virtualScrollerDisabled,pt:e.ptm(`virtualScroller`)}),te({content:C(function(t){var n=t.styleClass,r=t.contentRef,S=t.items,m=t.getItemOptions,A=t.contentStyle,_=t.itemSize;return[F(`ul`,j({ref:function(e){return l.listRef(e,r)},id:e.$id+`_list`,class:[e.cx(`list`),n],style:A,role:`listbox`,"aria-multiselectable":`true`,"aria-label":l.listAriaLabel},e.ptm(`list`)),[(Z(!0),R(c,null,Q(S,function(t,n){return Z(),R(c,{key:l.getOptionRenderKey(t,l.getOptionIndex(n,m))},[l.isOptionGroup(t)?(Z(),R(`li`,j({key:0,id:e.$id+`_`+l.getOptionIndex(n,m),style:{height:_?_+`px`:void 0},class:e.cx(`optionGroup`),role:`option`},{ref_for:!0},e.ptm(`optionGroup`)),[o(e.$slots,`optiongroup`,{option:t.optionGroup,index:l.getOptionIndex(n,m)},function(){return[V(p(l.getOptionGroupLabel(t.optionGroup)),1)]})],16,sa)):O((Z(),R(`li`,j({key:1,id:e.$id+`_`+l.getOptionIndex(n,m),style:{height:_?_+`px`:void 0},class:e.cx(`option`,{option:t,index:n,getItemOptions:m}),role:`option`,"aria-label":l.getOptionLabel(t),"aria-selected":l.isSelected(t),"aria-disabled":l.isOptionDisabled(t),"aria-setsize":l.ariaSetSize,"aria-posinset":l.getAriaPosInset(l.getOptionIndex(n,m)),onClick:function(e){return l.onOptionSelect(e,t,l.getOptionIndex(n,m),!0)},onMousemove:function(e){return l.onOptionMouseMove(e,l.getOptionIndex(n,m))}},{ref_for:!0},l.getCheckboxPTOptions(t,m,n,`option`),{"data-p-selected":l.isSelected(t),"data-p-focused":a.focusedOptionIndex===l.getOptionIndex(n,m),"data-p-disabled":l.isOptionDisabled(t)}),[H(X,{defaultValue:l.isSelected(t),binary:!0,tabindex:-1,variant:e.variant,unstyled:e.unstyled,pt:l.getCheckboxPTOptions(t,m,n,`pcOptionCheckbox`),formControl:{novalidate:!0}},{icon:C(function(r){return[e.$slots.optioncheckboxicon||e.$slots.itemcheckboxicon?(Z(),i(k(e.$slots.optioncheckboxicon||e.$slots.itemcheckboxicon),{key:0,checked:r.checked,class:P(r.class)},null,8,[`checked`,`class`])):r.checked?(Z(),i(k(e.checkboxIcon?`span`:`CheckIcon`),j({key:1,class:[r.class,ea({},e.checkboxIcon,r.checked)]},{ref_for:!0},l.getCheckboxPTOptions(t,m,n,`pcOptionCheckbox.icon`)),null,16,[`class`])):s(``,!0)]}),_:2},1032,[`defaultValue`,`variant`,`unstyled`,`pt`]),o(e.$slots,`option`,{option:t,selected:l.isSelected(t),index:l.getOptionIndex(n,m)},function(){return[F(`span`,j({ref_for:!0},e.ptm(`optionLabel`)),p(l.getOptionLabel(t)),17)]})],16,ca)),[[h]])],64)}),128)),a.filterValue&&(!S||S&&S.length===0)?(Z(),R(`li`,j({key:0,class:e.cx(`emptyMessage`),role:`option`},e.ptm(`emptyMessage`)),[o(e.$slots,`emptyfilter`,{},function(){return[V(p(l.emptyFilterMessageText),1)]})],16)):!e.options||e.options&&e.options.length===0?(Z(),R(`li`,j({key:1,class:e.cx(`emptyMessage`),role:`option`},e.ptm(`emptyMessage`)),[o(e.$slots,`empty`,{},function(){return[V(p(l.emptyMessageText),1)]})],16)):s(``,!0)],16,oa)]}),_:2},[e.$slots.loader?{name:`loader`,fn:C(function(t){var n=t.options;return[o(e.$slots,`loader`,{options:n})]}),key:`0`}:void 0]),1040,[`items`,`style`,`disabled`,`pt`])],16),o(e.$slots,`footer`,{value:e.d_value,options:l.visibleOptions}),!e.options||e.options&&e.options.length===0?(Z(),R(`span`,j({key:1,role:`status`,"aria-live":`polite`,class:`p-hidden-accessible`},e.ptm(`hiddenEmptyMessage`),{"data-p-hidden-accessible":!0}),p(l.emptyMessageText),17)):s(``,!0),F(`span`,j({role:`status`,"aria-live":`polite`,class:`p-hidden-accessible`},e.ptm(`hiddenSelectedMessage`),{"data-p-hidden-accessible":!0}),p(l.selectedMessageText),17),F(`span`,j({ref:`lastHiddenFocusableElementOnOverlay`,role:`presentation`,"aria-hidden":`true`,class:`p-hidden-accessible p-hidden-focusable`,tabindex:0,onFocus:t[4]||=function(){return l.onLastHiddenFocus&&l.onLastHiddenFocus.apply(l,arguments)}},e.ptm(`hiddenLastFocusableEl`),{"data-p-hidden-accessible":!0,"data-p-hidden-focusable":!0}),null,16)],16,aa)):s(``,!0)]}),_:3},16,[`onEnter`,`onAfterEnter`,`onLeave`,`onAfterLeave`])]}),_:3},8,[`appendTo`])],16,ta)};var la=n.extend({name:`popover`,style:`
    .p-popover {
        margin-block-start: dt('popover.gutter');
        background: dt('popover.background');
        color: dt('popover.color');
        border: 1px solid dt('popover.border.color');
        border-radius: dt('popover.border.radius');
        box-shadow: dt('popover.shadow');
        will-change: transform;
    }

    .p-popover-content {
        padding: dt('popover.content.padding');
    }

    .p-popover-flipped {
        margin-block-start: calc(dt('popover.gutter') * -1);
        margin-block-end: dt('popover.gutter');
    }

    .p-popover:after,
    .p-popover:before {
        bottom: 100%;
        left: calc(dt('popover.arrow.offset') + dt('popover.arrow.left'));
        content: ' ';
        height: 0;
        width: 0;
        position: absolute;
        pointer-events: none;
    }

    .p-popover:after {
        border-width: calc(dt('popover.gutter') - 2px);
        margin-left: calc(-1 * (dt('popover.gutter') - 2px));
        border-style: solid;
        border-color: transparent;
        border-bottom-color: dt('popover.background');
    }

    .p-popover:before {
        border-width: dt('popover.gutter');
        margin-left: calc(-1 * dt('popover.gutter'));
        border-style: solid;
        border-color: transparent;
        border-bottom-color: dt('popover.border.color');
    }

    .p-popover-flipped:after,
    .p-popover-flipped:before {
        bottom: auto;
        top: 100%;
    }

    .p-popover.p-popover-flipped:after {
        border-bottom-color: transparent;
        border-top-color: dt('popover.background');
    }

    .p-popover.p-popover-flipped:before {
        border-bottom-color: transparent;
        border-top-color: dt('popover.border.color');
    }
`,classes:{root:`p-popover p-component`,content:`p-popover-content`}}),ua={name:`Popover`,extends:{name:`BasePopover`,extends:nn,props:{dismissable:{type:Boolean,default:!0},appendTo:{type:[String,Object],default:`body`},baseZIndex:{type:Number,default:0},autoZIndex:{type:Boolean,default:!0},breakpoints:{type:Object,default:null},closeOnEscape:{type:Boolean,default:!0}},style:la,provide:function(){return{$pcPopover:this,$parentInstance:this}}},inheritAttrs:!1,emits:[`show`,`hide`],data:function(){return{visible:!1}},watch:{dismissable:{immediate:!0,handler:function(e){e?this.bindOutsideClickListener():this.unbindOutsideClickListener()}}},selfClick:!1,target:null,eventTarget:null,outsideClickListener:null,scrollHandler:null,resizeListener:null,container:null,styleElement:null,overlayEventListener:null,documentKeydownListener:null,contentResizeObserver:null,beforeUnmount:function(){this.dismissable&&this.unbindOutsideClickListener(),this.scrollHandler&&=(this.scrollHandler.destroy(),null),this.destroyStyle(),this.unbindResizeListener(),this.unbindContentResizeListener(),this.target=null,this.container&&this.autoZIndex&&I.clear(this.container),this.overlayEventListener&&=(q.off(`overlay-click`,this.overlayEventListener),null),this.container=null},mounted:function(){this.breakpoints&&this.createStyle()},methods:{toggle:function(e,t){this.visible?this.hide():this.show(e,t)},show:function(e,t){this.visible=!0,this.eventTarget=e.currentTarget,this.target=t||e.currentTarget},hide:function(){this.visible=!1},onContentClick:function(){this.selfClick=!0},onEnter:function(e){var t=this;cn(e,{position:`absolute`,top:`0`}),this.alignOverlay(),this.dismissable&&this.bindOutsideClickListener(),this.bindScrollListener(),this.bindResizeListener(),this.autoZIndex&&I.set(`overlay`,e,this.baseZIndex||this.$primevue.config.zIndex.overlay),this.overlayEventListener=function(e){t.container.contains(e.target)&&(t.selfClick=!0)},this.bindContentResizeListener(),this.focus(),q.on(`overlay-click`,this.overlayEventListener),this.$emit(`show`),this.closeOnEscape&&this.bindDocumentKeyDownListener()},onLeave:function(){this.unbindOutsideClickListener(),this.unbindScrollListener(),this.unbindResizeListener(),this.unbindDocumentKeyDownListener(),this.unbindContentResizeListener(),q.off(`overlay-click`,this.overlayEventListener),this.overlayEventListener=null,this.$emit(`hide`)},onAfterLeave:function(e){this.autoZIndex&&I.clear(e)},alignOverlay:function(){ue(this.container,this.target,!1);var e=rt(this.container),t=rt(this.target),n=0;e.left<t.left&&(n=t.left-e.left),this.container.style.setProperty(sn(`popover.arrow.left`).name,`${n}px`),e.top<t.top&&(this.container.setAttribute(`data-p-popover-flipped`,`true`),!this.isUnstyled&&st(this.container,`p-popover-flipped`))},onContentKeydown:function(e){e.code===`Escape`&&this.closeOnEscape&&(this.hide(),Y(this.target))},onButtonKeydown:function(e){switch(e.code){case`ArrowDown`:case`ArrowUp`:case`ArrowLeft`:case`ArrowRight`:e.preventDefault()}},focus:function(){var e=this.container.querySelector(`[autofocus]`);e&&e.focus()},onKeyDown:function(e){e.code===`Escape`&&this.closeOnEscape&&(this.visible=!1)},bindDocumentKeyDownListener:function(){this.documentKeydownListener||(this.documentKeydownListener=this.onKeyDown.bind(this),window.document.addEventListener(`keydown`,this.documentKeydownListener))},unbindDocumentKeyDownListener:function(){this.documentKeydownListener&&=(window.document.removeEventListener(`keydown`,this.documentKeydownListener),null)},bindOutsideClickListener:function(){var e=this;!this.outsideClickListener&&ce()&&(this.outsideClickListener=function(t){e.visible&&!e.selfClick&&!e.isTargetClicked(t)&&(e.visible=!1),e.selfClick=!1},document.addEventListener(`click`,this.outsideClickListener))},unbindOutsideClickListener:function(){this.outsideClickListener&&(document.removeEventListener(`click`,this.outsideClickListener),this.outsideClickListener=null,this.selfClick=!1)},bindScrollListener:function(){var e=this;this.scrollHandler||=new er(this.target,function(){e.visible&&=!1}),this.scrollHandler.bindScrollListener()},unbindScrollListener:function(){this.scrollHandler&&this.scrollHandler.unbindScrollListener()},bindResizeListener:function(){var e=this;this.resizeListener||(this.resizeListener=function(){e.visible&&!de()&&(e.visible=!1)},window.addEventListener(`resize`,this.resizeListener))},unbindResizeListener:function(){this.resizeListener&&=(window.removeEventListener(`resize`,this.resizeListener),null)},bindContentResizeListener:function(){var e=this;this.contentResizeObserver||(this.contentResizeObserver=new ResizeObserver(function(){e.visible&&e.alignOverlay()}),this.contentResizeObserver.observe(this.container))},unbindContentResizeListener:function(){this.contentResizeObserver&&=(this.contentResizeObserver.disconnect(),null)},isTargetClicked:function(e){return this.eventTarget&&(this.eventTarget===e.target||this.eventTarget.contains(e.target))},containerRef:function(e){this.container=e},createStyle:function(){if(!this.styleElement&&!this.isUnstyled){var e;this.styleElement=document.createElement(`style`),this.styleElement.type=`text/css`,dt(this.styleElement,`nonce`,(e=this.$primevue)==null||(e=e.config)==null||(e=e.csp)==null?void 0:e.nonce),document.head.appendChild(this.styleElement);var t=``;for(var n in this.breakpoints)t+=`
                        @media screen and (max-width: ${n}) {
                            .p-popover[${this.$attrSelector}] {
                                width: ${this.breakpoints[n]} !important;
                            }
                        }
                    `;this.styleElement.innerHTML=t}},destroyStyle:function(){this.styleElement&&=(document.head.removeChild(this.styleElement),null)},onOverlayClick:function(e){q.emit(`overlay-click`,{originalEvent:e,target:this.target})}},directives:{focustrap:en,ripple:lt},components:{Portal:r}},da=[`aria-modal`];ua.render=function(e,t,n,r,a,c){var l=w(`Portal`),Q=M(`focustrap`);return Z(),i(l,{appendTo:e.appendTo},{default:C(function(){return[H(m,j({name:`p-anchored-overlay`,onEnter:c.onEnter,onLeave:c.onLeave,onAfterLeave:c.onAfterLeave},e.ptm(`transition`)),{default:C(function(){return[a.visible?O((Z(),R(`div`,j({key:0,ref:c.containerRef,role:`dialog`,"aria-modal":a.visible,onClick:t[3]||=function(){return c.onOverlayClick&&c.onOverlayClick.apply(c,arguments)},class:e.cx(`root`)},e.ptmi(`root`)),[e.$slots.container?o(e.$slots,`container`,{key:0,closeCallback:c.hide,keydownCallback:function(e){return c.onButtonKeydown(e)}}):(Z(),R(`div`,j({key:1,class:e.cx(`content`),onClick:t[0]||=function(){return c.onContentClick&&c.onContentClick.apply(c,arguments)},onMousedown:t[1]||=function(){return c.onContentClick&&c.onContentClick.apply(c,arguments)},onKeydown:t[2]||=function(){return c.onContentKeydown&&c.onContentKeydown.apply(c,arguments)}},e.ptm(`content`)),[o(e.$slots,`default`)],16))],16,da)),[[Q]]):s(``,!0)]}),_:3},16,[`onEnter`,`onLeave`,`onAfterLeave`])]}),_:3},8,[`appendTo`])};function eo(e,t){return{list:()=>D.get(`/${e}/list`).then(t=>t[e]??[]),create:n=>D.post(`/${e}`,{[t]:{name:n}}),update:(n,r)=>D.put(`/${e}/${n}`,{[t]:{name:r}}),remove:t=>D.delete(`/${e}/${t}`)}}var to=eo(`sizes`,`size`),no=eo(`colors`,`color`),ro={class:`w-64`,"data-testid":`item-editor`},io={key:0,class:`max-h-60 overflow-y-auto`},ao=[`onClick`],oo={key:1,class:`text-center font-bold`},so=t({__name:`ItemEditor`,props:{api:{},items:{},deleteMessage:{}},emits:[`changed`],setup(e,{emit:t}){let n=e,r=t,{t:o}=S(),s=un(),{run:l}=lr(),m=T(``),V=T(),X=T(``),_=T();async function b(){let e=m.value.trim();e&&await l(()=>n.api.create(e))&&(m.value=``,r(`changed`))}async function x(e){V.value=e.id,X.value=e.name,await a(),_.value?.[0]?.$el.focus()}async function f(e){let t=X.value.trim();if(V.value=void 0,!t)return C(e);t!==e.name&&await l(()=>n.api.update(e.id,t))&&r(`changed`)}let C=e=>s(n.deleteMessage,async()=>{await l(()=>n.api.remove(e.id))&&r(`changed`)});return(t,n)=>(Z(),R(`div`,ro,[H(N(K),{modelValue:m.value,"onUpdate:modelValue":n[0]||=e=>m.value=e,class:`mb-2 w-full`,placeholder:N(o)(`ENTER`),"data-testid":`item-new`,onKeydown:A(E(b,[`prevent`]),[`enter`])},null,8,[`modelValue`,`placeholder`,`onKeydown`]),e.items.length?(Z(),R(`ul`,io,[(Z(!0),R(c,null,Q(e.items,e=>(Z(),R(`li`,{key:e.id,class:`border-t border-border py-1`},[V.value===e.id?(Z(),i(N(K),{key:0,ref_for:!0,ref_key:`editInput`,ref:_,modelValue:X.value,"onUpdate:modelValue":n[1]||=e=>X.value=e,class:`w-full`,placeholder:N(o)(`ENTER`),"data-testid":`item-edit`,onKeydown:[A(E(t=>f(e),[`prevent`]),[`enter`]),n[2]||=A(e=>V.value=void 0,[`esc`])]},null,8,[`modelValue`,`placeholder`,`onKeydown`])):(Z(),R(`button`,{key:1,type:`button`,class:`w-full cursor-pointer text-left`,"data-testid":`item-name`,onClick:t=>x(e)},p(e.name),9,ao))]))),128))])):(Z(),R(`p`,oo,p(N(o)(`NO_RECORDS_FOUND`)),1))]))}}),co={class:`flex gap-2`},lo={class:`flex gap-2`},uo={class:`flex gap-2`},es={class:`mt-4 flex flex-wrap gap-4`,"data-testid":`product-images`},ts={class:`mb-1 flex cursor-pointer items-center justify-center gap-1 text-sm`},ns=[`checked`,`aria-label`,`onChange`],rs=[`onClick`],is=[`src`],as=t({__name:`ProductEditor`,props:e({collectionSlug:{},product:{},startTab:{}},{visible:{type:Boolean,required:!0},visibleModifiers:{}}),emits:e([`closed`],[`update:visible`]),setup(e,{emit:t}){let n=e,r=x(e,`visible`),a=t,o=_[0],{t:s}=S(),m=sr(),A=un(),{busy:X,run:b}=lr(),f=T(),w=T(`basic`),E=T([]),D=T([]),O=ee({name:``,description:``,details_text:``,published:!1,is_top:!1,size_ids:[],color_ids:[],price:null,currency:o}),k=T(),j=T();async function M(){E.value=await b(()=>to.list())??[]}async function P(){D.value=await b(()=>no.list())??[]}h(r,e=>e&&function(){let e=n.product;f.value=e,w.value=n.startTab??`basic`,O.name=e?.name??``,O.description=e?.description??``,O.details_text=e?.details_text??``,O.published=!!e?.published,O.is_top=!!e?.is_top,O.size_ids=[...e?.size_ids??[]],O.color_ids=[...e?.color_ids??[]],O.price=e?.price??null,O.currency=e?.currency??o,M(),P()}(),{immediate:!0});let te=l(()=>!!f.value),ne=l(()=>O.name.trim()!==``),ie=()=>({...O,currency:O.price?O.currency:null}),oe=l(()=>f.value?.images??[]);async function se(){let e=f.value;if(e){if(!await b(()=>y.update(n.collectionSlug,e.slug,ie())))return;m.updated(`PRODUCT`),r.value=!1}else{let e=await b(()=>y.create(n.collectionSlug,ie()));if(!e)return;f.value=e,m.created(`PRODUCT`),w.value=`images`}}async function d(e){let t=f.value;if(!t||e.is_cover)return;let r=await b(()=>ti.makeCover(n.collectionSlug,t.slug,e.id));r&&(f.value=r,m.imageMadeCover())}async function ce(e){let t=f.value;if(!t)return;let r=await b(()=>ti.upload(n.collectionSlug,t.slug,e));r&&(f.value={...t,images:r.images},m.imageUploaded(),r.images.length===1&&r.images[0]&&await d(r.images[0]))}return(e,t)=>(Z(),i(ae,{visible:r.value,"onUpdate:visible":t[11]||=e=>r.value=e,tab:w.value,"onUpdate:tab":t[12]||=e=>w.value=e,title:`PRODUCT`,"is-edit":te.value,saving:N(X),"can-save":ne.value,"image-tab":``,onSave:se,onClose:t[13]||=e=>a(`closed`)},{basic:C(()=>[H(J,{label:N(s)(`NAME`),for:`product-name`,required:``},{default:C(()=>[H(N(K),{id:`product-name`,modelValue:O.name,"onUpdate:modelValue":t[0]||=e=>O.name=e,class:`w-full`,placeholder:N(s)(`ENTER_PRODUCT_NAME`),autofocus:``},null,8,[`modelValue`,`placeholder`])]),_:1},8,[`label`]),H(J,{label:N(s)(`DESCRIPTION`),for:`product-description`},{default:C(()=>[H(N(cr),{id:`product-description`,modelValue:O.description,"onUpdate:modelValue":t[1]||=e=>O.description=e,rows:`4`,class:`w-full`,placeholder:N(s)(`ENTER_DESCRIPTION`)},null,8,[`modelValue`,`placeholder`])]),_:1},8,[`label`]),H(J,{label:N(s)(`DETAILS_FABRIC`),for:`product-details-text`},{default:C(()=>[H(N(cr),{id:`product-details-text`,modelValue:O.details_text,"onUpdate:modelValue":t[2]||=e=>O.details_text=e,rows:`3`,class:`w-full`,placeholder:N(s)(`ENTER_DETAILS_TEXT`)},null,8,[`modelValue`,`placeholder`])]),_:1},8,[`label`]),H(J,{label:N(s)(`SIZE`),for:`product-sizes`},{default:C(()=>[F(`div`,co,[H(N(di),{modelValue:O.size_ids,"onUpdate:modelValue":t[3]||=e=>O.size_ids=e,"input-id":`product-sizes`,options:E.value,"option-label":`name`,"option-value":`id`,placeholder:N(s)(`CHOOSE`),display:`chip`,class:`min-w-0 flex-1`},null,8,[`modelValue`,`options`,`placeholder`]),H(N(B),{label:N(s)(`ADD_SIZE`),severity:`secondary`,outlined:``,"data-testid":`add-size`,onClick:t[4]||=e=>k.value?.toggle(e)},null,8,[`label`])]),H(N(ua),{ref_key:`sizePopover`,ref:k},{default:C(()=>[H(so,{api:N(to),items:E.value,"delete-message":`DELETE_SIZE_MESSAGE`,onChanged:M},null,8,[`api`,`items`])]),_:1},512)]),_:1},8,[`label`]),H(J,{label:N(s)(`COLOR`),for:`product-colors`},{default:C(()=>[F(`div`,lo,[H(N(di),{modelValue:O.color_ids,"onUpdate:modelValue":t[5]||=e=>O.color_ids=e,"input-id":`product-colors`,options:D.value,"option-label":`name`,"option-value":`id`,placeholder:N(s)(`CHOOSE`),display:`chip`,class:`min-w-0 flex-1`},null,8,[`modelValue`,`options`,`placeholder`]),H(N(B),{label:N(s)(`ADD_COLOR`),severity:`secondary`,outlined:``,"data-testid":`add-color`,onClick:t[6]||=e=>j.value?.toggle(e)},null,8,[`label`])]),H(N(ua),{ref_key:`colorPopover`,ref:j},{default:C(()=>[H(so,{api:N(no),items:D.value,"delete-message":`DELETE_COLOR_MESSAGE`,onChanged:P},null,8,[`api`,`items`])]),_:1},512)]),_:1},8,[`label`]),H(J,{label:N(s)(`PRICE`),for:`product-price`},{default:C(()=>[F(`div`,uo,[H(N(re),{modelValue:O.price,"onUpdate:modelValue":t[7]||=e=>O.price=e,"input-id":`product-price`,min:1,"max-fraction-digits":0,"use-grouping":``,class:`min-w-0 flex-1`,"input-class":`w-full`},null,8,[`modelValue`]),H(N(ar),{modelValue:O.currency,"onUpdate:modelValue":t[8]||=e=>O.currency=e,"input-id":`product-currency`,options:[...N(_)],"aria-label":N(s)(`CURRENCY`),disabled:!O.price,class:`w-28`},null,8,[`modelValue`,`options`,`aria-label`,`disabled`])])]),_:1},8,[`label`]),H(J,{label:N(s)(`PUBLISHED`),for:`product-published`},{default:C(()=>[H(N(ln),{modelValue:O.published,"onUpdate:modelValue":t[9]||=e=>O.published=e,"input-id":`product-published`,binary:``},null,8,[`modelValue`])]),_:1},8,[`label`]),H(J,{label:N(s)(`TOP_PRODUCT`),for:`product-top`},{default:C(()=>[H(N(ln),{modelValue:O.is_top,"onUpdate:modelValue":t[10]||=e=>O.is_top=e,"input-id":`product-top`,binary:``},null,8,[`modelValue`])]),_:1},8,[`label`])]),images:C(()=>[H(ur,{uploading:N(X),onUpload:ce},null,8,[`uploading`]),F(`div`,es,[(Z(!0),R(c,null,Q(oe.value,e=>(Z(),R(`div`,{key:e.id,class:`w-40 text-center`,"data-testid":`product-image`},[F(`label`,ts,[F(`input`,{type:`radio`,name:`cover`,checked:!!e.is_cover,"aria-label":e.is_cover?N(s)(`COVER`):N(s)(`MAKE_COVER`),"data-testid":`image-cover`,onChange:t=>d(e)},null,40,ns),V(` `+p(e.is_cover?N(s)(`COVER`):N(s)(`MAKE_COVER`)),1)]),F(`button`,{type:`button`,class:`mb-1 block w-full cursor-pointer border border-border p-1`,onClick:t=>d(e)},[F(`img`,{src:e.url,alt:``,class:`mx-auto max-h-40 max-w-full`},null,8,is)],8,rs),H(N(B),{label:N(s)(`DELETE`),severity:`danger`,size:`small`,"data-testid":`image-delete`,onClick:t=>(e=>A(`DELETE_IMAGE_MESSAGE`,async()=>{let t=f.value;if(!t)return;let r=await b(()=>ti.remove(n.collectionSlug,t.slug,e.id));r&&(f.value=r,m.imageDeleted())}))(e)},null,8,[`label`,`onClick`])]))),128))])]),_:1},8,[`visible`,`tab`,`is-edit`,`saving`,`can-save`]))}}),os=t({__name:`CollectionProductsView`,setup(e){let t=[{field:`cover_image`,header:`COVER`,kind:`image`,width:`120px`},{field:`name`,header:`NAME`,sortable:!0},{field:`description`,header:`DESCRIPTION`,sortable:!0},{field:`price`,header:`PRICE`,kind:`price`,sortable:!0,width:`140px`},{field:`updated_at`,header:`EDIT_DATE`,kind:`date`,sortable:!0,width:`200px`}],n=b(),r=sr(),i=un(),{run:a}=lr(),o=l(()=>String(n.params.collectionId)),s=se({basePath:()=>`/collection/${encodeURIComponent(o.value)}/products`,sortFields:[`name`,`description`,`price`,`published`,`updated_at`]}),Q=dr(async()=>{let e=await ne.get(o.value);return{parentName:e.name,items:e.products??[]}},s,`name`);X(()=>a(Q.reload)),h(o,()=>a(Q.reload));let S=T(!1),p=T(),m=T(`basic`);async function A(e,t){let n=e?await a(()=>y.get(o.value,e.slug)):void 0;(!e||n)&&(p.value=n,m.value=t,S.value=!0)}let V=e=>i(`DELETE_PRODUCT_MESSAGE`,async()=>{await a(()=>y.remove(o.value,e.slug))&&(r.deleted(`PRODUCT`),await a(Q.reload))});async function _(e,t){await a(()=>y.update(o.value,e.slug,{name:e.name,description:e.description??void 0,is_top:e.is_top,size_ids:e.size_ids,color_ids:e.color_ids,published:t}))&&(e.published=t,r.published(`PRODUCT`,t))}return(e,n)=>(Z(),R(c,null,[H(d,{title:`PRODUCTS`,"parent-kind":`COLLECTION`,"parent-name":N(Q).parentName.value},null,8,[`parent-name`]),H(oe,{"search-input":N(s).searchInput.value,"onUpdate:searchInput":n[2]||=e=>N(s).searchInput.value=e,"search-placeholder":`SEARCH_BY_NAME`,"add-label":`ADD_PRODUCT`,onSearch:N(s).search,onClear:N(s).clearSearch,onAdd:n[3]||=e=>A(void 0,`basic`)},{default:C(()=>[H(ie,{columns:t,rows:N(Q).rows.value,"total-count":N(Q).totalCount.value,"sort-by":N(s).sortBy.value,"sort-direction":N(s).sortDirection.value,loading:N(Q).loading.value,"toggle-published":_,published:``,upload:``,onSort:N(s).sort,onEdit:n[0]||=e=>A(e,`basic`),onUpload:n[1]||=e=>A(e,`images`),onDelete:V},null,8,[`rows`,`total-count`,`sort-by`,`sort-direction`,`loading`,`onSort`])]),_:1},8,[`search-input`,`onSearch`,`onClear`]),H(as,{visible:S.value,"onUpdate:visible":n[4]||=e=>S.value=e,"collection-slug":o.value,product:p.value,"start-tab":m.value,onClosed:n[5]||=e=>N(a)(N(Q).reload)},null,8,[`visible`,`collection-slug`,`product`,`start-tab`])],64))}});export{os as default};
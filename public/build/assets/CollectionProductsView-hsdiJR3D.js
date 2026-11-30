import{A as e,C as t,D as n,Et as r,F as i,G as a,I as o,K as s,M as c,N as l,Ot as u,P as d,T as f,Tt as p,U as m,V as h,_ as g,c as _,d as v,et as y,g as b,h as x,l as S,lt as C,nt as w,p as T,r as E,s as D,u as O,w as k}from"./runtime-core.esm-bundler-tnVo2t4E.js";import{A,S as ee,T as j,_ as te,a as M,j as N,l as P}from"./vue-router-BuAUWZLJ.js";import{t as ne}from"./collections-CULPZarz.js";import{a as re,i as ie,n as ae,r as oe,t as se}from"./useListState-CABLYatW.js";import{t as F}from"./PageHeading-BSRPPpld.js";import{a as I,c as L,h as R,m as z,n as ce,o as le,r as ue,s as de}from"./admin-BmXEhVxj.js";import{n as fe,t as pe}from"./useConfirm-C7i9AkHR.js";import{t as B}from"./inputtext-DJ6kzsJp.js";import{$ as V,F as me,H,Q as he,R as ge,T as _e,V as ve,X as ye,Y as be,Z as xe,_ as Se,a as Ce,dt as U,it as W,j as we,l as Te,lt as G,p as Ee,pt as K,r as De,rt as Oe,t as ke,ut as Ae,w as je,x as Me,z as Ne}from"./ripple-DgBeZmZw.js";import{a as Pe,c as Fe,i as Ie,n as Le,o as Re,r as q,s as ze,t as Be}from"./select-BoZymZnD.js";import{n as Ve,t as He}from"./useNotify-D72y0TsK.js";import{t as Ue}from"./textarea-CP4ZptTq.js";import{t as We}from"./useBusy-BICy-qy1.js";import{t as J}from"./FormRow-Fj2Ma3ep.js";import{t as Ge}from"./ImageUrlField-BQXhgqzb.js";import{t as Ke}from"./useEmbeddedList-DyZrTQGW.js";var qe=e=>`/collections/${encodeURIComponent(e)}/products`,Y=(e,t)=>`${qe(e)}/${encodeURIComponent(t)}`,X={get:(e,t)=>P.get(Y(e,t)),create:(e,t)=>P.post(qe(e),{product:t}),update:(e,t,n)=>P.put(Y(e,t),{product:n}),remove:(e,t)=>P.delete(Y(e,t))},Je={upload:(e,t,n)=>P.post(`${Y(e,t)}/images/upload`,{image:{url:n}}),makeCover:(e,t,n)=>P.patch(`${Y(e,t)}/images/${n}/make_cover`),remove:(e,t,n)=>P.delete(`${Y(e,t)}/images/${n}`)},Ye=Te.extend({name:`chip`,style:`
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
`,classes:{root:`p-chip p-component`,image:`p-chip-image`,icon:`p-chip-icon`,label:`p-chip-label`,removeIcon:`p-chip-remove-icon`}}),Xe={name:`Chip`,extends:{name:`BaseChip`,extends:Ce,props:{label:{type:[String,Number],default:null},icon:{type:String,default:null},image:{type:String,default:null},removable:{type:Boolean,default:!1},removeIcon:{type:String,default:void 0}},style:Ye,provide:function(){return{$pcChip:this,$parentInstance:this}}},inheritAttrs:!1,emits:[`remove`],data:function(){return{visible:!0}},methods:{onKeydown:function(e){(e.key===`Enter`||e.key===`Backspace`)&&this.close(e)},close:function(e){this.visible=!1,this.$emit(`remove`,e)}},computed:{dataP:function(){return V({removable:this.removable})}},components:{TimesCircleIcon:ce}},Ze=[`aria-label`,`data-p`],Qe=[`src`];function $e(t,n,r,i,a,s){return a.visible?(e(),v(`div`,k({key:0,class:t.cx(`root`),"aria-label":t.label},t.ptmi(`root`),{"data-p":s.dataP}),[l(t.$slots,`default`,{},function(){return[t.image?(e(),v(`img`,k({key:0,src:t.image},t.ptm(`image`),{class:t.cx(`image`)}),null,16,Qe)):t.$slots.icon?(e(),S(o(t.$slots.icon),k({key:1,class:t.cx(`icon`)},t.ptm(`icon`)),null,16,[`class`])):t.icon?(e(),v(`span`,k({key:2,class:[t.cx(`icon`),t.icon]},t.ptm(`icon`)),null,16)):O(``,!0),t.label===null?O(``,!0):(e(),v(`div`,k({key:3,class:t.cx(`label`)},t.ptm(`label`)),u(t.label),17))]}),t.removable?l(t.$slots,`removeicon`,{key:0,removeCallback:s.close,keydownCallback:s.onKeydown},function(){return[(e(),S(o(t.removeIcon?`span`:`TimesCircleIcon`),k({class:[t.cx(`removeIcon`),t.removeIcon],onClick:s.close,onKeydown:s.onKeydown},t.ptm(`removeIcon`)),null,16,[`class`,`onClick`,`onKeydown`]))]}):O(``,!0)],16,Ze)):O(``,!0)}Xe.render=$e;var et=Te.extend({name:`multiselect`,style:`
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
`,classes:{root:function(e){var t=e.instance,n=e.props;return[`p-multiselect p-component p-inputwrapper`,{"p-multiselect-display-chip":n.display===`chip`,"p-disabled":n.disabled,"p-invalid":t.$invalid,"p-variant-filled":t.$variant===`filled`,"p-focus":t.focused,"p-inputwrapper-filled":t.$filled,"p-inputwrapper-focus":t.focused||t.overlayVisible,"p-multiselect-open":t.overlayVisible,"p-multiselect-fluid":t.$fluid,"p-multiselect-sm p-inputfield-sm":n.size===`small`,"p-multiselect-lg p-inputfield-lg":n.size===`large`}]},labelContainer:`p-multiselect-label-container`,label:function(e){var t=e.instance,n=e.props;return[`p-multiselect-label`,{"p-placeholder":t.label===n.placeholder,"p-multiselect-label-empty":!n.placeholder&&!t.$filled}]},clearIcon:`p-multiselect-clear-icon`,chipItem:`p-multiselect-chip-item`,pcChip:`p-multiselect-chip`,chipIcon:`p-multiselect-chip-icon`,dropdown:`p-multiselect-dropdown`,loadingIcon:`p-multiselect-loading-icon`,dropdownIcon:`p-multiselect-dropdown-icon`,overlay:`p-multiselect-overlay p-component`,header:`p-multiselect-header`,pcFilterContainer:`p-multiselect-filter-container`,pcFilter:`p-multiselect-filter`,listContainer:`p-multiselect-list-container`,list:`p-multiselect-list`,optionGroup:`p-multiselect-option-group`,option:function(e){var t=e.instance,n=e.option,r=e.index,i=e.getItemOptions,a=e.props;return[`p-multiselect-option`,{"p-multiselect-option-selected":t.isSelected(n)&&a.highlightOnSelect,"p-focus":t.focusedOptionIndex===t.getOptionIndex(r,i),"p-disabled":t.isOptionDisabled(n)}]},emptyMessage:`p-multiselect-empty-message`},inlineStyles:{root:function(e){return{position:e.props.appendTo===`self`?`relative`:void 0}}}}),tt={name:`BaseMultiSelect`,extends:Ve,props:{options:Array,optionLabel:null,optionValue:null,optionDisabled:null,optionGroupLabel:null,optionGroupChildren:null,scrollHeight:{type:String,default:`14rem`},placeholder:String,inputId:{type:String,default:null},panelClass:{type:String,default:null},panelStyle:{type:null,default:null},overlayClass:{type:String,default:null},overlayStyle:{type:null,default:null},dataKey:null,showClear:{type:Boolean,default:!1},clearIcon:{type:String,default:void 0},resetFilterOnClear:{type:Boolean,default:!1},filter:Boolean,filterPlaceholder:String,filterLocale:String,filterMatchMode:{type:String,default:`contains`},filterFields:{type:Array,default:null},appendTo:{type:[String,Object],default:`body`},display:{type:String,default:`comma`},selectedItemsLabel:{type:String,default:null},maxSelectedLabels:{type:Number,default:null},selectionLimit:{type:Number,default:null},showToggleAll:{type:Boolean,default:!0},loading:{type:Boolean,default:!1},checkboxIcon:{type:String,default:void 0},dropdownIcon:{type:String,default:void 0},filterIcon:{type:String,default:void 0},loadingIcon:{type:String,default:void 0},removeTokenIcon:{type:String,default:void 0},chipIcon:{type:String,default:void 0},selectAll:{type:Boolean,default:null},resetFilterOnHide:{type:Boolean,default:!1},virtualScrollerOptions:{type:Object,default:null},autoOptionFocus:{type:Boolean,default:!1},autoFilterFocus:{type:Boolean,default:!1},focusOnHover:{type:Boolean,default:!0},highlightOnSelect:{type:Boolean,default:!1},filterMessage:{type:String,default:null},selectionMessage:{type:String,default:null},emptySelectionMessage:{type:String,default:null},emptyFilterMessage:{type:String,default:null},emptyMessage:{type:String,default:null},tabindex:{type:Number,default:0},ariaLabel:{type:String,default:null},ariaLabelledby:{type:String,default:null}},style:et,provide:function(){return{$pcMultiSelect:this,$parentInstance:this}}};function Z(e){"@babel/helpers - typeof";return Z=typeof Symbol==`function`&&typeof Symbol.iterator==`symbol`?function(e){return typeof e}:function(e){return e&&typeof Symbol==`function`&&e.constructor===Symbol&&e!==Symbol.prototype?`symbol`:typeof e},Z(e)}function nt(e,t){var n=Object.keys(e);if(Object.getOwnPropertySymbols){var r=Object.getOwnPropertySymbols(e);t&&(r=r.filter(function(t){return Object.getOwnPropertyDescriptor(e,t).enumerable})),n.push.apply(n,r)}return n}function rt(e){for(var t=1;t<arguments.length;t++){var n=arguments[t]==null?{}:arguments[t];t%2?nt(Object(n),!0).forEach(function(t){Q(e,t,n[t])}):Object.getOwnPropertyDescriptors?Object.defineProperties(e,Object.getOwnPropertyDescriptors(n)):nt(Object(n)).forEach(function(t){Object.defineProperty(e,t,Object.getOwnPropertyDescriptor(n,t))})}return e}function Q(e,t,n){return(t=it(t))in e?Object.defineProperty(e,t,{value:n,enumerable:!0,configurable:!0,writable:!0}):e[t]=n,e}function it(e){var t=at(e,`string`);return Z(t)==`symbol`?t:t+``}function at(e,t){if(Z(e)!=`object`||!e)return e;var n=e[Symbol.toPrimitive];if(n!==void 0){var r=n.call(e,t);if(Z(r)!=`object`)return r;throw TypeError(`@@toPrimitive must return a primitive value.`)}return(t===`string`?String:Number)(e)}function ot(e){return ut(e)||lt(e)||ct(e)||st()}function st(){throw TypeError(`Invalid attempt to spread non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}function ct(e,t){if(e){if(typeof e==`string`)return dt(e,t);var n={}.toString.call(e).slice(8,-1);return n===`Object`&&e.constructor&&(n=e.constructor.name),n===`Map`||n===`Set`?Array.from(e):n===`Arguments`||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)?dt(e,t):void 0}}function lt(e){if(typeof Symbol<`u`&&e[Symbol.iterator]!=null||e[`@@iterator`]!=null)return Array.from(e)}function ut(e){if(Array.isArray(e))return dt(e)}function dt(e,t){(t==null||t>e.length)&&(t=e.length);for(var n=0,r=Array(t);n<t;n++)r[n]=e[n];return r}var ft={name:`MultiSelect`,extends:tt,inheritAttrs:!1,emits:[`change`,`focus`,`blur`,`before-show`,`before-hide`,`show`,`hide`,`filter`,`selectall-change`],inject:{$pcFluid:{default:null}},outsideClickListener:null,scrollHandler:null,resizeListener:null,overlay:null,list:null,virtualScroller:null,startRangeIndex:-1,searchTimeout:null,searchValue:``,selectOnFocus:!1,data:function(){return{clicked:!1,focused:!1,focusedOptionIndex:-1,filterValue:null,overlayVisible:!1}},watch:{options:function(){this.autoUpdateModel()}},mounted:function(){this.autoUpdateModel()},beforeUnmount:function(){this.unbindOutsideClickListener(),this.unbindResizeListener(),this.scrollHandler&&=(this.scrollHandler.destroy(),null),this.overlay&&=(R.clear(this.overlay),null)},methods:{getOptionIndex:function(e,t){return this.virtualScrollerDisabled?e:t&&t(e).index},getOptionLabel:function(e){return this.optionLabel?U(e,this.optionLabel):e},getOptionValue:function(e){return this.optionValue?U(e,this.optionValue):e},getOptionRenderKey:function(e,t){return this.dataKey?U(e,this.dataKey):this.getOptionLabel(e)+`_${t}`},getHeaderCheckboxPTOptions:function(e){return this.ptm(e,{context:{selected:this.allSelected}})},getCheckboxPTOptions:function(e,t,n,r){return this.ptm(r,{context:{selected:this.isSelected(e),focused:this.focusedOptionIndex===this.getOptionIndex(n,t),disabled:this.isOptionDisabled(e)}})},isOptionDisabled:function(e){return this.maxSelectionLimitReached&&!this.isSelected(e)?!0:this.optionDisabled?U(e,this.optionDisabled):!1},isOptionGroup:function(e){return!!(this.optionGroupLabel&&e.optionGroup&&e.group)},getOptionGroupLabel:function(e){return U(e,this.optionGroupLabel)},getOptionGroupChildren:function(e){return U(e,this.optionGroupChildren)},getAriaPosInset:function(e){var t=this;return(this.optionGroupLabel?e-this.visibleOptions.slice(0,e).filter(function(e){return t.isOptionGroup(e)}).length:e)+1},show:function(e){this.$emit(`before-show`),this.overlayVisible=!0,this.focusedOptionIndex=this.focusedOptionIndex===-1?this.autoOptionFocus?this.findFirstFocusedOptionIndex():this.findSelectedOptionIndex():this.focusedOptionIndex,e&&H(this.$refs.focusInput)},hide:function(e){var t=this,n=function(){t.$emit(`before-hide`),t.overlayVisible=!1,t.clicked=!1,t.focusedOptionIndex=-1,t.searchValue=``,t.resetFilterOnHide&&(t.filterValue=null),e&&H(t.$refs.focusInput)};setTimeout(function(){n()},0)},onFocus:function(e){this.disabled||(this.focused=!0,this.overlayVisible&&(this.focusedOptionIndex=this.focusedOptionIndex===-1?this.autoOptionFocus?this.findFirstFocusedOptionIndex():this.findSelectedOptionIndex():this.focusedOptionIndex,!this.autoFilterFocus&&this.scrollInView(this.focusedOptionIndex)),this.$emit(`focus`,e))},onBlur:function(e){var t,n;this.clicked=!1,this.focused=!1,this.focusedOptionIndex=-1,this.searchValue=``,this.$emit(`blur`,e),(t=(n=this.formField).onBlur)==null||t.call(n)},onKeyDown:function(e){var t=this;if(this.disabled)e.preventDefault();else{var n=e.metaKey||e.ctrlKey;switch(e.code){case`ArrowDown`:this.onArrowDownKey(e);break;case`ArrowUp`:this.onArrowUpKey(e);break;case`Home`:this.onHomeKey(e);break;case`End`:this.onEndKey(e);break;case`PageDown`:this.onPageDownKey(e);break;case`PageUp`:this.onPageUpKey(e);break;case`Enter`:case`NumpadEnter`:case`Space`:this.onEnterKey(e);break;case`Escape`:this.onEscapeKey(e);break;case`Tab`:this.onTabKey(e);break;case`ShiftLeft`:case`ShiftRight`:this.onShiftKey(e);break;default:if(e.code===`KeyA`&&n){var r=this.visibleOptions.filter(function(e){return t.isValidOption(e)}).map(function(e){return t.getOptionValue(e)});this.updateModel(e,r),e.preventDefault();break}!n&&Oe(e.key)&&(!this.overlayVisible&&this.show(),this.searchOptions(e),e.preventDefault())}this.clicked=!1}},onContainerClick:function(e){this.disabled||this.loading||e.target.tagName===`INPUT`||e.target.getAttribute(`data-pc-section`)===`clearicon`||e.target.closest(`[data-pc-section="clearicon"]`)||(this.overlay&&this.overlay.contains(e.target)||(this.overlayVisible?this.hide(!0):this.show(!0)),this.clicked=!0)},onClearClick:function(e){this.updateModel(e,[]),this.resetFilterOnClear&&(this.filterValue=null)},onFirstHiddenFocus:function(e){var t=e.relatedTarget===this.$refs.focusInput?xe(this.overlay,`:not([data-p-hidden-focusable="true"])`):this.$refs.focusInput;H(t)},onLastHiddenFocus:function(e){var t=e.relatedTarget===this.$refs.focusInput?_e(this.overlay,`:not([data-p-hidden-focusable="true"])`):this.$refs.focusInput;H(t)},onOptionSelect:function(e,t){var n=this,r=arguments.length>2&&arguments[2]!==void 0?arguments[2]:-1,i=arguments.length>3&&arguments[3]!==void 0&&arguments[3];if(!(this.disabled||this.isOptionDisabled(t))){var a=this.isSelected(t),o=null;o=a?this.d_value.filter(function(e){return!G(e,n.getOptionValue(t),n.equalityKey)}):[].concat(ot(this.d_value||[]),[this.getOptionValue(t)]),this.updateModel(e,o),r!==-1&&(this.focusedOptionIndex=r),i&&H(this.$refs.focusInput)}},onOptionMouseMove:function(e,t){this.focusOnHover&&this.changeFocusedOptionIndex(e,t)},onOptionSelectRange:function(e){var t=this,n=arguments.length>1&&arguments[1]!==void 0?arguments[1]:-1,r=arguments.length>2&&arguments[2]!==void 0?arguments[2]:-1;if(n===-1&&(n=this.findNearestSelectedOptionIndex(r,!0)),r===-1&&(r=this.findNearestSelectedOptionIndex(n)),n!==-1&&r!==-1){var i=Math.min(n,r),a=Math.max(n,r),o=this.visibleOptions.slice(i,a+1).filter(function(e){return t.isValidOption(e)}).map(function(e){return t.getOptionValue(e)});this.updateModel(e,o)}},onFilterChange:function(e){var t=e.target.value;this.filterValue=t,this.focusedOptionIndex=-1,this.$emit(`filter`,{originalEvent:e,value:t}),!this.virtualScrollerDisabled&&this.virtualScroller.scrollToIndex(0)},onFilterKeyDown:function(e){switch(e.code){case`ArrowDown`:this.onArrowDownKey(e);break;case`ArrowUp`:this.onArrowUpKey(e,!0);break;case`ArrowLeft`:case`ArrowRight`:this.onArrowLeftKey(e,!0);break;case`Home`:this.onHomeKey(e,!0);break;case`End`:this.onEndKey(e,!0);break;case`Enter`:case`NumpadEnter`:this.onEnterKey(e);break;case`Escape`:this.onEscapeKey(e);break;case`Tab`:this.onTabKey(e,!0)}},onFilterBlur:function(){this.focusedOptionIndex=-1},onFilterUpdated:function(){this.overlayVisible&&this.alignOverlay()},onOverlayClick:function(e){q.emit(`overlay-click`,{originalEvent:e,target:this.$el})},onOverlayKeyDown:function(e){e.code===`Escape`&&this.onEscapeKey(e)},onArrowDownKey:function(e){if(!this.overlayVisible)this.show();else{var t=this.focusedOptionIndex===-1?this.clicked?this.findFirstOptionIndex():this.findFirstFocusedOptionIndex():this.findNextOptionIndex(this.focusedOptionIndex);e.shiftKey&&this.onOptionSelectRange(e,this.startRangeIndex,t),this.changeFocusedOptionIndex(e,t)}e.preventDefault()},onArrowUpKey:function(e){var t=arguments.length>1&&arguments[1]!==void 0&&arguments[1];if(e.altKey&&!t)this.focusedOptionIndex!==-1&&this.onOptionSelect(e,this.visibleOptions[this.focusedOptionIndex]),this.overlayVisible&&this.hide(),e.preventDefault();else{var n=this.focusedOptionIndex===-1?this.clicked?this.findLastOptionIndex():this.findLastFocusedOptionIndex():this.findPrevOptionIndex(this.focusedOptionIndex);e.shiftKey&&this.onOptionSelectRange(e,n,this.startRangeIndex),this.changeFocusedOptionIndex(e,n),!this.overlayVisible&&this.show(),e.preventDefault()}},onArrowLeftKey:function(e){arguments.length>1&&arguments[1]!==void 0&&arguments[1]&&(this.focusedOptionIndex=-1)},onHomeKey:function(e){if(arguments.length>1&&arguments[1]!==void 0&&arguments[1]){var t=e.currentTarget;e.shiftKey?t.setSelectionRange(0,e.target.selectionStart):(t.setSelectionRange(0,0),this.focusedOptionIndex=-1)}else{var n=e.metaKey||e.ctrlKey,r=this.findFirstOptionIndex();e.shiftKey&&n&&this.onOptionSelectRange(e,r,this.startRangeIndex),this.changeFocusedOptionIndex(e,r),!this.overlayVisible&&this.show()}e.preventDefault()},onEndKey:function(e){if(arguments.length>1&&arguments[1]!==void 0&&arguments[1]){var t=e.currentTarget;if(e.shiftKey)t.setSelectionRange(e.target.selectionStart,t.value.length);else{var n=t.value.length;t.setSelectionRange(n,n),this.focusedOptionIndex=-1}}else{var r=e.metaKey||e.ctrlKey,i=this.findLastOptionIndex();e.shiftKey&&r&&this.onOptionSelectRange(e,this.startRangeIndex,i),this.changeFocusedOptionIndex(e,i),!this.overlayVisible&&this.show()}e.preventDefault()},onPageUpKey:function(e){this.scrollInView(0),e.preventDefault()},onPageDownKey:function(e){this.scrollInView(this.visibleOptions.length-1),e.preventDefault()},onEnterKey:function(e){this.overlayVisible?this.focusedOptionIndex!==-1&&(e.shiftKey?this.onOptionSelectRange(e,this.focusedOptionIndex):this.onOptionSelect(e,this.visibleOptions[this.focusedOptionIndex])):(this.focusedOptionIndex=-1,this.onArrowDownKey(e)),e.preventDefault()},onEscapeKey:function(e){this.overlayVisible&&(this.hide(!0),e.stopPropagation()),e.preventDefault()},onTabKey:function(e){arguments.length>1&&arguments[1]!==void 0&&arguments[1]||(this.overlayVisible&&this.hasFocusableElements()?(H(e.shiftKey?this.$refs.lastHiddenFocusableElementOnOverlay:this.$refs.firstHiddenFocusableElementOnOverlay),e.preventDefault()):(this.focusedOptionIndex!==-1&&this.onOptionSelect(e,this.visibleOptions[this.focusedOptionIndex]),this.overlayVisible&&this.hide(this.filter)))},onShiftKey:function(){this.startRangeIndex=this.focusedOptionIndex},onOverlayEnter:function(e){R.set(`overlay`,e,this.$primevue.config.zIndex.overlay),we(e,{position:`absolute`,top:`0`}),this.alignOverlay(),this.scrollInView(),this.autoFilterFocus&&H(this.$refs.filterInput.$el),this.autoUpdateModel(),this.$attrSelector&&e.setAttribute(this.$attrSelector,``)},onOverlayAfterEnter:function(){this.bindOutsideClickListener(),this.bindScrollListener(),this.bindResizeListener(),this.$emit(`show`)},onOverlayLeave:function(e){e.style.pointerEvents=`none`,this.unbindOutsideClickListener(),this.unbindScrollListener(),this.unbindResizeListener(),this.$emit(`hide`),this.overlay=null},onOverlayAfterLeave:function(e){R.clear(e)},alignOverlay:function(){this.appendTo===`self`?Me(this.overlay,this.$el):(this.overlay.style.minWidth=ye(this.$el)+`px`,Se(this.overlay,this.$el))},bindOutsideClickListener:function(){var e=this;this.outsideClickListener||(this.outsideClickListener=function(t){e.overlayVisible&&e.isOutsideClicked(t)&&e.hide()},document.addEventListener(`click`,this.outsideClickListener,!0))},unbindOutsideClickListener:function(){this.outsideClickListener&&=(document.removeEventListener(`click`,this.outsideClickListener,!0),null)},bindScrollListener:function(){var e=this;this.scrollHandler||=new Fe(this.$refs.container,function(){e.overlayVisible&&e.hide()}),this.scrollHandler.bindScrollListener()},unbindScrollListener:function(){this.scrollHandler&&this.scrollHandler.unbindScrollListener()},bindResizeListener:function(){var e=this;this.resizeListener||(this.resizeListener=function(){e.overlayVisible&&!ge()&&e.hide()},window.addEventListener(`resize`,this.resizeListener))},unbindResizeListener:function(){this.resizeListener&&=(window.removeEventListener(`resize`,this.resizeListener),null)},isOutsideClicked:function(e){return!(this.$el.isSameNode(e.target)||this.$el.contains(e.target)||this.overlay&&this.overlay.contains(e.target))},getLabelByValue:function(e){var t=this,n=(this.optionGroupLabel?this.flatOptions(this.options):this.options||[]).find(function(n){return!t.isOptionGroup(n)&&G(t.getOptionValue(n),e,t.equalityKey)});return this.getOptionLabel(n)},getSelectedItemsLabel:function(){var e=/{(.*?)}/,t=this.selectedItemsLabel||this.$primevue.config.locale.selectionMessage;return e.test(t)?t.replace(t.match(e)[0],this.d_value.length+``):t},onToggleAll:function(e){var t=this;if(this.selectAll!==null)this.$emit(`selectall-change`,{originalEvent:e,checked:!this.allSelected});else{var n=this.allSelected?[]:this.visibleOptions.filter(function(e){return t.isValidOption(e)}).map(function(e){return t.getOptionValue(e)});this.updateModel(e,n)}},removeOption:function(e,t){var n=this;e.stopPropagation();var r=this.d_value.filter(function(e){return!G(e,t,n.equalityKey)});this.updateModel(e,r)},clearFilter:function(){this.filterValue=null},hasFocusableElements:function(){return ve(this.overlay,`:not([data-p-hidden-focusable="true"])`).length>0},isOptionMatched:function(e){return this.isValidOption(e)&&typeof this.getOptionLabel(e)==`string`&&this.getOptionLabel(e)?.toLocaleLowerCase(this.filterLocale).startsWith(this.searchValue.toLocaleLowerCase(this.filterLocale))},isValidOption:function(e){return K(e)&&!(this.isOptionDisabled(e)||this.isOptionGroup(e))},isValidSelectedOption:function(e){return this.isValidOption(e)&&this.isSelected(e)},isEquals:function(e,t){return G(e,t,this.equalityKey)},isSelected:function(e){var t=this,n=this.getOptionValue(e);return(this.d_value||[]).some(function(e){return t.isEquals(e,n)})},findFirstOptionIndex:function(){var e=this;return this.visibleOptions.findIndex(function(t){return e.isValidOption(t)})},findLastOptionIndex:function(){var e=this;return W(this.visibleOptions,function(t){return e.isValidOption(t)})},findNextOptionIndex:function(e){var t=this,n=e<this.visibleOptions.length-1?this.visibleOptions.slice(e+1).findIndex(function(e){return t.isValidOption(e)}):-1;return n>-1?n+e+1:e},findPrevOptionIndex:function(e){var t=this,n=e>0?W(this.visibleOptions.slice(0,e),function(e){return t.isValidOption(e)}):-1;return n>-1?n:e},findSelectedOptionIndex:function(){var e=this;if(this.$filled){for(var t=function(){var t=e.d_value[r],n=e.visibleOptions.findIndex(function(n){return e.isValidSelectedOption(n)&&e.isEquals(t,e.getOptionValue(n))});if(n>-1)return{v:n}},n,r=this.d_value.length-1;r>=0;r--)if(n=t(),n)return n.v}return-1},findFirstSelectedOptionIndex:function(){var e=this;return this.$filled?this.visibleOptions.findIndex(function(t){return e.isValidSelectedOption(t)}):-1},findLastSelectedOptionIndex:function(){var e=this;return this.$filled?W(this.visibleOptions,function(t){return e.isValidSelectedOption(t)}):-1},findNextSelectedOptionIndex:function(e){var t=this,n=this.$filled&&e<this.visibleOptions.length-1?this.visibleOptions.slice(e+1).findIndex(function(e){return t.isValidSelectedOption(e)}):-1;return n>-1?n+e+1:-1},findPrevSelectedOptionIndex:function(e){var t=this,n=this.$filled&&e>0?W(this.visibleOptions.slice(0,e),function(e){return t.isValidSelectedOption(e)}):-1;return n>-1?n:-1},findNearestSelectedOptionIndex:function(e){var t=arguments.length>1&&arguments[1]!==void 0&&arguments[1],n=-1;return this.$filled&&(t?(n=this.findPrevSelectedOptionIndex(e),n=n===-1?this.findNextSelectedOptionIndex(e):n):(n=this.findNextSelectedOptionIndex(e),n=n===-1?this.findPrevSelectedOptionIndex(e):n)),n>-1?n:e},findFirstFocusedOptionIndex:function(){var e=this.findFirstSelectedOptionIndex();return e<0?this.findFirstOptionIndex():e},findLastFocusedOptionIndex:function(){var e=this.findSelectedOptionIndex();return e<0?this.findLastOptionIndex():e},searchOptions:function(e){var t=this;this.searchValue=(this.searchValue||``)+e.key;var n=-1;K(this.searchValue)&&(this.focusedOptionIndex===-1?n=this.visibleOptions.findIndex(function(e){return t.isOptionMatched(e)}):(n=this.visibleOptions.slice(this.focusedOptionIndex).findIndex(function(e){return t.isOptionMatched(e)}),n=n===-1?this.visibleOptions.slice(0,this.focusedOptionIndex).findIndex(function(e){return t.isOptionMatched(e)}):n+this.focusedOptionIndex),n===-1&&this.focusedOptionIndex===-1&&(n=this.findFirstFocusedOptionIndex()),n!==-1&&this.changeFocusedOptionIndex(e,n)),this.searchTimeout&&clearTimeout(this.searchTimeout),this.searchTimeout=setTimeout(function(){t.searchValue=``,t.searchTimeout=null},500)},changeFocusedOptionIndex:function(e,t){this.focusedOptionIndex!==t&&(this.focusedOptionIndex=t,this.scrollInView(),this.selectOnFocus&&this.onOptionSelect(e,this.visibleOptions[t]))},scrollInView:function(){var e=this,t=arguments.length>0&&arguments[0]!==void 0?arguments[0]:-1;this.$nextTick(function(){var n=t===-1?e.focusedOptionId:`${e.$id}_${t}`,r=he(e.list,`li[id="${n}"]`);r?r.scrollIntoView&&r.scrollIntoView({block:`nearest`,inline:`nearest`}):e.virtualScrollerDisabled||e.virtualScroller&&e.virtualScroller.scrollToIndex(t===-1?e.focusedOptionIndex:t)})},autoUpdateModel:function(){if(this.autoOptionFocus&&(this.focusedOptionIndex=this.findFirstFocusedOptionIndex()),this.selectOnFocus&&this.autoOptionFocus&&!this.$filled){var e=this.getOptionValue(this.visibleOptions[this.focusedOptionIndex]);this.updateModel(null,[e])}},updateModel:function(e,t){this.writeValue(t,e),this.$emit(`change`,{originalEvent:e,value:t})},flatOptions:function(e){var t=this;return(e||[]).reduce(function(e,n,r){var i=t.getOptionGroupChildren(n);return i&&Array.isArray(i)?(e.push({optionGroup:n,group:!0,index:r}),i.forEach(function(t){return e.push(t)})):e.push(n),e},[])},overlayRef:function(e){this.overlay=e},listRef:function(e,t){this.list=e,t&&t(e)},virtualScrollerRef:function(e){this.virtualScroller=e}},computed:{visibleOptions:function(){var e=this,t=this.optionGroupLabel?this.flatOptions(this.options):this.options||[];if(this.filterValue){var n=z.filter(t,this.searchFields,this.filterValue,this.filterMatchMode,this.filterLocale);if(this.optionGroupLabel){var r=this.options||[],i=[];return r.forEach(function(t){var r=e.getOptionGroupChildren(t).filter(function(e){return n.includes(e)});r.length>0&&i.push(rt(rt({},t),{},Q({},typeof e.optionGroupChildren==`string`?e.optionGroupChildren:`items`,ot(r))))}),this.flatOptions(i)}return n}return t},label:function(){var e;if(this.d_value&&this.d_value.length){if(this.loading&&(!this.options||this.options.length===0))e=this.placeholder;else if(K(this.maxSelectedLabels)&&this.d_value.length>this.maxSelectedLabels)return this.getSelectedItemsLabel();else{e=``;for(var t=0;t<this.d_value.length;t++)t!==0&&(e+=`, `),e+=this.getLabelByValue(this.d_value[t])}}else e=this.placeholder;return e},chipSelectedItems:function(){return K(this.maxSelectedLabels)&&this.d_value&&this.d_value.length>this.maxSelectedLabels},allSelected:function(){var e=this;return this.selectAll===null?K(this.visibleOptions)&&this.visibleOptions.every(function(t){return e.isOptionGroup(t)||e.isOptionDisabled(t)||e.isSelected(t)}):this.selectAll},hasSelectedOption:function(){return this.$filled},equalityKey:function(){return this.optionValue?null:this.dataKey},searchFields:function(){return this.filterFields||[this.optionLabel]},maxSelectionLimitReached:function(){return this.selectionLimit&&this.d_value&&this.d_value.length===this.selectionLimit},filterResultMessageText:function(){return K(this.visibleOptions)?this.filterMessageText.replaceAll(`{0}`,this.visibleOptions.length):this.emptyFilterMessageText},filterMessageText:function(){return this.filterMessage||this.$primevue.config.locale.searchMessage||``},emptyFilterMessageText:function(){return this.emptyFilterMessage||this.$primevue.config.locale.emptySearchMessage||this.$primevue.config.locale.emptyFilterMessage||``},emptyMessageText:function(){return this.emptyMessage||this.$primevue.config.locale.emptyMessage||``},selectionMessageText:function(){return this.selectionMessage||this.$primevue.config.locale.selectionMessage||``},emptySelectionMessageText:function(){return this.emptySelectionMessage||this.$primevue.config.locale.emptySelectionMessage||``},selectedMessageText:function(){return this.$filled?this.selectionMessageText.replaceAll(`{0}`,this.d_value.length):this.emptySelectionMessageText},focusedOptionId:function(){return this.focusedOptionIndex===-1?null:`${this.$id}_${this.focusedOptionIndex}`},ariaSetSize:function(){var e=this;return this.visibleOptions.filter(function(t){return!e.isOptionGroup(t)}).length},toggleAllAriaLabel:function(){return this.$primevue.config.locale.aria?this.$primevue.config.locale.aria[this.allSelected?`selectAll`:`unselectAll`]:void 0},listAriaLabel:function(){return this.$primevue.config.locale.aria?this.$primevue.config.locale.aria.listLabel:void 0},virtualScrollerDisabled:function(){return!this.virtualScrollerOptions},hasFluid:function(){return Ae(this.fluid)?!!this.$pcFluid:this.fluid},isClearIconVisible:function(){return this.showClear&&this.d_value&&this.d_value.length&&this.d_value!=null&&K(this.options)&&!this.disabled&&!this.loading},containerDataP:function(){return V(Q({invalid:this.$invalid,disabled:this.disabled,focus:this.focused,fluid:this.$fluid,filled:this.$variant===`filled`},this.size,this.size))},labelDataP:function(){return V(Q(Q(Q({placeholder:this.label===this.placeholder,clearable:this.showClear,disabled:this.disabled},this.size,this.size),`has-chip`,this.display===`chip`&&this.d_value&&this.d_value.length&&(!this.maxSelectedLabels||this.d_value.length<=this.maxSelectedLabels)),`empty`,!this.placeholder&&!this.$filled))},dropdownIconDataP:function(){return V(Q({},this.size,this.size))},overlayDataP:function(){return V(Q({},`portal-`+this.appendTo,`portal-`+this.appendTo))}},directives:{ripple:ke},components:{InputText:B,Checkbox:fe,VirtualScroller:Le,Portal:I,Chip:Xe,IconField:Pe,InputIcon:Ie,TimesIcon:de,SearchIcon:Re,ChevronDownIcon:ze,SpinnerIcon:De,CheckIcon:ue}};function $(e){"@babel/helpers - typeof";return $=typeof Symbol==`function`&&typeof Symbol.iterator==`symbol`?function(e){return typeof e}:function(e){return e&&typeof Symbol==`function`&&e.constructor===Symbol&&e!==Symbol.prototype?`symbol`:typeof e},$(e)}function pt(e,t,n){return(t=mt(t))in e?Object.defineProperty(e,t,{value:n,enumerable:!0,configurable:!0,writable:!0}):e[t]=n,e}function mt(e){var t=ht(e,`string`);return $(t)==`symbol`?t:t+``}function ht(e,t){if($(e)!=`object`||!e)return e;var n=e[Symbol.toPrimitive];if(n!==void 0){var r=n.call(e,t);if($(r)!=`object`)return r;throw TypeError(`@@toPrimitive must return a primitive value.`)}return(t===`string`?String:Number)(e)}var gt=[`data-p`],_t=[`id`,`disabled`,`placeholder`,`tabindex`,`aria-label`,`aria-labelledby`,`aria-expanded`,`aria-controls`,`aria-activedescendant`,`aria-invalid`],vt=[`data-p`],yt={key:1},bt=[`data-p`],xt=[`id`,`aria-label`],St=[`id`],Ct=[`id`,`aria-label`,`aria-selected`,`aria-disabled`,`aria-setsize`,`aria-posinset`,`onClick`,`onMousemove`,`data-p-selected`,`data-p-focused`,`data-p-disabled`];function wt(t,n,f,m,h,g){var y=d(`Chip`),C=d(`SpinnerIcon`),w=d(`Checkbox`),D=d(`InputText`),A=d(`SearchIcon`),ee=d(`InputIcon`),te=d(`IconField`),M=d(`VirtualScroller`),N=d(`Portal`),P=i(`ripple`);return e(),v(`div`,k({ref:`container`,class:t.cx(`root`),style:t.sx(`root`),onClick:n[7]||=function(){return g.onContainerClick&&g.onContainerClick.apply(g,arguments)},"data-p":g.containerDataP},t.ptmi(`root`)),[_(`div`,k({class:`p-hidden-accessible`},t.ptm(`hiddenInputContainer`),{"data-p-hidden-accessible":!0}),[_(`input`,k({ref:`focusInput`,id:t.inputId,type:`text`,readonly:``,disabled:t.disabled,placeholder:t.placeholder,tabindex:t.disabled?-1:t.tabindex,role:`combobox`,"aria-label":t.ariaLabel,"aria-labelledby":t.ariaLabelledby,"aria-haspopup":`listbox`,"aria-expanded":h.overlayVisible,"aria-controls":h.overlayVisible?t.$id+`_list`:void 0,"aria-activedescendant":h.focused?g.focusedOptionId:void 0,"aria-invalid":t.invalid||void 0,onFocus:n[0]||=function(){return g.onFocus&&g.onFocus.apply(g,arguments)},onBlur:n[1]||=function(){return g.onBlur&&g.onBlur.apply(g,arguments)},onKeydown:n[2]||=function(){return g.onKeyDown&&g.onKeyDown.apply(g,arguments)}},t.ptm(`hiddenInput`)),null,16,_t)],16),_(`div`,k({class:t.cx(`labelContainer`)},t.ptm(`labelContainer`)),[_(`div`,k({class:t.cx(`label`),"data-p":g.labelDataP},t.ptm(`label`)),[l(t.$slots,`value`,{value:t.d_value,placeholder:t.placeholder},function(){return[t.display===`comma`?(e(),v(E,{key:0},[x(u(g.label||`empty`),1)],64)):t.display===`chip`?(e(),v(E,{key:1},[t.loading&&(!t.options||t.options.length===0)?(e(),v(E,{key:0},[x(u(t.placeholder||`empty`),1)],64)):g.chipSelectedItems?(e(),v(`span`,yt,u(g.label),1)):(e(!0),v(E,{key:2},c(t.d_value,function(n,r){return e(),v(`span`,k({key:`chip-${g.getLabelByValue(n)}_${r}`,class:t.cx(`chipItem`)},{ref_for:!0},t.ptm(`chipItem`)),[l(t.$slots,`chip`,{value:n,removeCallback:function(e){return g.removeOption(e,n)}},function(){return[b(y,{class:p(t.cx(`pcChip`)),label:g.getLabelByValue(n),removeIcon:t.chipIcon||t.removeTokenIcon,removable:``,unstyled:t.unstyled,onRemove:function(e){return g.removeOption(e,n)},pt:t.ptm(`pcChip`)},{removeicon:a(function(){return[l(t.$slots,t.$slots.chipicon?`chipicon`:`removetokenicon`,{class:p(t.cx(`chipIcon`)),item:n,removeCallback:function(e){return g.removeOption(e,n)}})]}),_:2},1032,[`class`,`label`,`removeIcon`,`unstyled`,`onRemove`,`pt`])]})],16)}),128)),!t.d_value||t.d_value.length===0?(e(),v(E,{key:3},[x(u(t.placeholder||`empty`),1)],64)):O(``,!0)],64)):O(``,!0)]})],16,vt)],16),g.isClearIconVisible?l(t.$slots,`clearicon`,{key:0,class:p(t.cx(`clearIcon`)),clearCallback:g.onClearClick},function(){return[(e(),S(o(t.clearIcon?`i`:`TimesIcon`),k({ref:`clearIcon`,class:[t.cx(`clearIcon`),t.clearIcon],onClick:g.onClearClick},t.ptm(`clearIcon`),{"data-pc-section":`clearicon`}),null,16,[`class`,`onClick`]))]}):O(``,!0),_(`div`,k({class:t.cx(`dropdown`)},t.ptm(`dropdown`)),[t.loading?l(t.$slots,`loadingicon`,{key:0,class:p(t.cx(`loadingIcon`))},function(){return[t.loadingIcon?(e(),v(`span`,k({key:0,class:[t.cx(`loadingIcon`),`pi-spin`,t.loadingIcon],"aria-hidden":`true`},t.ptm(`loadingIcon`)),null,16)):(e(),S(C,k({key:1,class:t.cx(`loadingIcon`),spin:``,"aria-hidden":`true`},t.ptm(`loadingIcon`)),null,16,[`class`]))]}):l(t.$slots,`dropdownicon`,{key:1,class:p(t.cx(`dropdownIcon`))},function(){return[(e(),S(o(t.dropdownIcon?`span`:`ChevronDownIcon`),k({class:[t.cx(`dropdownIcon`),t.dropdownIcon],"aria-hidden":`true`,"data-p":g.dropdownIconDataP},t.ptm(`dropdownIcon`)),null,16,[`class`,`data-p`]))]})],16),b(N,{appendTo:t.appendTo},{default:a(function(){return[b(j,k({name:`p-anchored-overlay`,onEnter:g.onOverlayEnter,onAfterEnter:g.onOverlayAfterEnter,onLeave:g.onOverlayLeave,onAfterLeave:g.onOverlayAfterLeave},t.ptm(`transition`)),{default:a(function(){return[h.overlayVisible?(e(),v(`div`,k({key:0,ref:g.overlayRef,style:[t.panelStyle,t.overlayStyle],class:[t.cx(`overlay`),t.panelClass,t.overlayClass],onClick:n[5]||=function(){return g.onOverlayClick&&g.onOverlayClick.apply(g,arguments)},onKeydown:n[6]||=function(){return g.onOverlayKeyDown&&g.onOverlayKeyDown.apply(g,arguments)},"data-p":g.overlayDataP},t.ptm(`overlay`)),[_(`span`,k({ref:`firstHiddenFocusableElementOnOverlay`,role:`presentation`,"aria-hidden":`true`,class:`p-hidden-accessible p-hidden-focusable`,tabindex:0,onFocus:n[3]||=function(){return g.onFirstHiddenFocus&&g.onFirstHiddenFocus.apply(g,arguments)}},t.ptm(`hiddenFirstFocusableEl`),{"data-p-hidden-accessible":!0,"data-p-hidden-focusable":!0}),null,16),l(t.$slots,`header`,{value:t.d_value,options:g.visibleOptions}),t.showToggleAll&&t.selectionLimit==null||t.filter?(e(),v(`div`,k({key:0,class:t.cx(`header`)},t.ptm(`header`)),[t.showToggleAll&&t.selectionLimit==null?(e(),S(w,{key:0,modelValue:g.allSelected,binary:!0,disabled:t.disabled,variant:t.variant,"aria-label":g.toggleAllAriaLabel,onChange:g.onToggleAll,unstyled:t.unstyled,pt:g.getHeaderCheckboxPTOptions(`pcHeaderCheckbox`),formControl:{novalidate:!0}},{icon:a(function(n){return[t.$slots.headercheckboxicon?(e(),S(o(t.$slots.headercheckboxicon),{key:0,checked:n.checked,class:p(n.class)},null,8,[`checked`,`class`])):n.checked?(e(),S(o(t.checkboxIcon?`span`:`CheckIcon`),k({key:1,class:[n.class,pt({},t.checkboxIcon,n.checked)]},g.getHeaderCheckboxPTOptions(`pcHeaderCheckbox.icon`)),null,16,[`class`])):O(``,!0)]}),_:1},8,[`modelValue`,`disabled`,`variant`,`aria-label`,`onChange`,`unstyled`,`pt`])):O(``,!0),t.filter?(e(),S(te,{key:1,class:p(t.cx(`pcFilterContainer`)),unstyled:t.unstyled,pt:t.ptm(`pcFilterContainer`)},{default:a(function(){return[b(D,{ref:`filterInput`,value:h.filterValue,onVnodeMounted:g.onFilterUpdated,onVnodeUpdated:g.onFilterUpdated,class:p(t.cx(`pcFilter`)),placeholder:t.filterPlaceholder,disabled:t.disabled,variant:t.variant,unstyled:t.unstyled,role:`searchbox`,autocomplete:`off`,"aria-owns":t.$id+`_list`,"aria-activedescendant":g.focusedOptionId,onKeydown:g.onFilterKeyDown,onBlur:g.onFilterBlur,onInput:g.onFilterChange,pt:t.ptm(`pcFilter`),formControl:{novalidate:!0}},null,8,[`value`,`onVnodeMounted`,`onVnodeUpdated`,`class`,`placeholder`,`disabled`,`variant`,`unstyled`,`aria-owns`,`aria-activedescendant`,`onKeydown`,`onBlur`,`onInput`,`pt`]),b(ee,{unstyled:t.unstyled,pt:t.ptm(`pcFilterIconContainer`)},{default:a(function(){return[l(t.$slots,`filtericon`,{},function(){return[t.filterIcon?(e(),v(`span`,k({key:0,class:t.filterIcon},t.ptm(`filterIcon`)),null,16)):(e(),S(A,r(k({key:1},t.ptm(`filterIcon`))),null,16))]})]}),_:3},8,[`unstyled`,`pt`])]}),_:3},8,[`class`,`unstyled`,`pt`])):O(``,!0),t.filter?(e(),v(`span`,k({key:2,role:`status`,"aria-live":`polite`,class:`p-hidden-accessible`},t.ptm(`hiddenFilterResult`),{"data-p-hidden-accessible":!0}),u(g.filterResultMessageText),17)):O(``,!0)],16)):O(``,!0),_(`div`,k({class:t.cx(`listContainer`),style:{"max-height":g.virtualScrollerDisabled?t.scrollHeight:``}},t.ptm(`listContainer`)),[b(M,k({ref:g.virtualScrollerRef},t.virtualScrollerOptions,{items:g.visibleOptions,style:{height:t.scrollHeight},tabindex:-1,disabled:g.virtualScrollerDisabled,pt:t.ptm(`virtualScroller`)}),T({content:a(function(n){var r=n.styleClass,i=n.contentRef,d=n.items,f=n.getItemOptions,m=n.contentStyle,y=n.itemSize;return[_(`ul`,k({ref:function(e){return g.listRef(e,i)},id:t.$id+`_list`,class:[t.cx(`list`),r],style:m,role:`listbox`,"aria-multiselectable":`true`,"aria-label":g.listAriaLabel},t.ptm(`list`)),[(e(!0),v(E,null,c(d,function(n,r){return e(),v(E,{key:g.getOptionRenderKey(n,g.getOptionIndex(r,f))},[g.isOptionGroup(n)?(e(),v(`li`,k({key:0,id:t.$id+`_`+g.getOptionIndex(r,f),style:{height:y?y+`px`:void 0},class:t.cx(`optionGroup`),role:`option`},{ref_for:!0},t.ptm(`optionGroup`)),[l(t.$slots,`optiongroup`,{option:n.optionGroup,index:g.getOptionIndex(r,f)},function(){return[x(u(g.getOptionGroupLabel(n.optionGroup)),1)]})],16,St)):s((e(),v(`li`,k({key:1,id:t.$id+`_`+g.getOptionIndex(r,f),style:{height:y?y+`px`:void 0},class:t.cx(`option`,{option:n,index:r,getItemOptions:f}),role:`option`,"aria-label":g.getOptionLabel(n),"aria-selected":g.isSelected(n),"aria-disabled":g.isOptionDisabled(n),"aria-setsize":g.ariaSetSize,"aria-posinset":g.getAriaPosInset(g.getOptionIndex(r,f)),onClick:function(e){return g.onOptionSelect(e,n,g.getOptionIndex(r,f),!0)},onMousemove:function(e){return g.onOptionMouseMove(e,g.getOptionIndex(r,f))}},{ref_for:!0},g.getCheckboxPTOptions(n,f,r,`option`),{"data-p-selected":g.isSelected(n),"data-p-focused":h.focusedOptionIndex===g.getOptionIndex(r,f),"data-p-disabled":g.isOptionDisabled(n)}),[b(w,{defaultValue:g.isSelected(n),binary:!0,tabindex:-1,variant:t.variant,unstyled:t.unstyled,pt:g.getCheckboxPTOptions(n,f,r,`pcOptionCheckbox`),formControl:{novalidate:!0}},{icon:a(function(i){return[t.$slots.optioncheckboxicon||t.$slots.itemcheckboxicon?(e(),S(o(t.$slots.optioncheckboxicon||t.$slots.itemcheckboxicon),{key:0,checked:i.checked,class:p(i.class)},null,8,[`checked`,`class`])):i.checked?(e(),S(o(t.checkboxIcon?`span`:`CheckIcon`),k({key:1,class:[i.class,pt({},t.checkboxIcon,i.checked)]},{ref_for:!0},g.getCheckboxPTOptions(n,f,r,`pcOptionCheckbox.icon`)),null,16,[`class`])):O(``,!0)]}),_:2},1032,[`defaultValue`,`variant`,`unstyled`,`pt`]),l(t.$slots,`option`,{option:n,selected:g.isSelected(n),index:g.getOptionIndex(r,f)},function(){return[_(`span`,k({ref_for:!0},t.ptm(`optionLabel`)),u(g.getOptionLabel(n)),17)]})],16,Ct)),[[P]])],64)}),128)),h.filterValue&&(!d||d&&d.length===0)?(e(),v(`li`,k({key:0,class:t.cx(`emptyMessage`),role:`option`},t.ptm(`emptyMessage`)),[l(t.$slots,`emptyfilter`,{},function(){return[x(u(g.emptyFilterMessageText),1)]})],16)):!t.options||t.options&&t.options.length===0?(e(),v(`li`,k({key:1,class:t.cx(`emptyMessage`),role:`option`},t.ptm(`emptyMessage`)),[l(t.$slots,`empty`,{},function(){return[x(u(g.emptyMessageText),1)]})],16)):O(``,!0)],16,xt)]}),_:2},[t.$slots.loader?{name:`loader`,fn:a(function(e){var n=e.options;return[l(t.$slots,`loader`,{options:n})]}),key:`0`}:void 0]),1040,[`items`,`style`,`disabled`,`pt`])],16),l(t.$slots,`footer`,{value:t.d_value,options:g.visibleOptions}),!t.options||t.options&&t.options.length===0?(e(),v(`span`,k({key:1,role:`status`,"aria-live":`polite`,class:`p-hidden-accessible`},t.ptm(`hiddenEmptyMessage`),{"data-p-hidden-accessible":!0}),u(g.emptyMessageText),17)):O(``,!0),_(`span`,k({role:`status`,"aria-live":`polite`,class:`p-hidden-accessible`},t.ptm(`hiddenSelectedMessage`),{"data-p-hidden-accessible":!0}),u(g.selectedMessageText),17),_(`span`,k({ref:`lastHiddenFocusableElementOnOverlay`,role:`presentation`,"aria-hidden":`true`,class:`p-hidden-accessible p-hidden-focusable`,tabindex:0,onFocus:n[4]||=function(){return g.onLastHiddenFocus&&g.onLastHiddenFocus.apply(g,arguments)}},t.ptm(`hiddenLastFocusableEl`),{"data-p-hidden-accessible":!0,"data-p-hidden-focusable":!0}),null,16)],16,bt)):O(``,!0)]}),_:3},16,[`onEnter`,`onAfterEnter`,`onLeave`,`onAfterLeave`])]}),_:3},8,[`appendTo`])],16,gt)}ft.render=wt;var Tt=Te.extend({name:`popover`,style:`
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
`,classes:{root:`p-popover p-component`,content:`p-popover-content`}}),Et={name:`Popover`,extends:{name:`BasePopover`,extends:Ce,props:{dismissable:{type:Boolean,default:!0},appendTo:{type:[String,Object],default:`body`},baseZIndex:{type:Number,default:0},autoZIndex:{type:Boolean,default:!0},breakpoints:{type:Object,default:null},closeOnEscape:{type:Boolean,default:!0}},style:Tt,provide:function(){return{$pcPopover:this,$parentInstance:this}}},inheritAttrs:!1,emits:[`show`,`hide`],data:function(){return{visible:!1}},watch:{dismissable:{immediate:!0,handler:function(e){e?this.bindOutsideClickListener():this.unbindOutsideClickListener()}}},selfClick:!1,target:null,eventTarget:null,outsideClickListener:null,scrollHandler:null,resizeListener:null,container:null,styleElement:null,overlayEventListener:null,documentKeydownListener:null,contentResizeObserver:null,beforeUnmount:function(){this.dismissable&&this.unbindOutsideClickListener(),this.scrollHandler&&=(this.scrollHandler.destroy(),null),this.destroyStyle(),this.unbindResizeListener(),this.unbindContentResizeListener(),this.target=null,this.container&&this.autoZIndex&&R.clear(this.container),this.overlayEventListener&&=(q.off(`overlay-click`,this.overlayEventListener),null),this.container=null},mounted:function(){this.breakpoints&&this.createStyle()},methods:{toggle:function(e,t){this.visible?this.hide():this.show(e,t)},show:function(e,t){this.visible=!0,this.eventTarget=e.currentTarget,this.target=t||e.currentTarget},hide:function(){this.visible=!1},onContentClick:function(){this.selfClick=!0},onEnter:function(e){var t=this;we(e,{position:`absolute`,top:`0`}),this.alignOverlay(),this.dismissable&&this.bindOutsideClickListener(),this.bindScrollListener(),this.bindResizeListener(),this.autoZIndex&&R.set(`overlay`,e,this.baseZIndex||this.$primevue.config.zIndex.overlay),this.overlayEventListener=function(e){t.container.contains(e.target)&&(t.selfClick=!0)},this.bindContentResizeListener(),this.focus(),q.on(`overlay-click`,this.overlayEventListener),this.$emit(`show`),this.closeOnEscape&&this.bindDocumentKeyDownListener()},onLeave:function(){this.unbindOutsideClickListener(),this.unbindScrollListener(),this.unbindResizeListener(),this.unbindDocumentKeyDownListener(),this.unbindContentResizeListener(),q.off(`overlay-click`,this.overlayEventListener),this.overlayEventListener=null,this.$emit(`hide`)},onAfterLeave:function(e){this.autoZIndex&&R.clear(e)},alignOverlay:function(){Se(this.container,this.target,!1);var e=je(this.container),t=je(this.target),n=0;e.left<t.left&&(n=t.left-e.left),this.container.style.setProperty(Ee(`popover.arrow.left`).name,`${n}px`),e.top<t.top&&(this.container.setAttribute(`data-p-popover-flipped`,`true`),!this.isUnstyled&&me(this.container,`p-popover-flipped`))},onContentKeydown:function(e){e.code===`Escape`&&this.closeOnEscape&&(this.hide(),H(this.target))},onButtonKeydown:function(e){switch(e.code){case`ArrowDown`:case`ArrowUp`:case`ArrowLeft`:case`ArrowRight`:e.preventDefault()}},focus:function(){var e=this.container.querySelector(`[autofocus]`);e&&e.focus()},onKeyDown:function(e){e.code===`Escape`&&this.closeOnEscape&&(this.visible=!1)},bindDocumentKeyDownListener:function(){this.documentKeydownListener||(this.documentKeydownListener=this.onKeyDown.bind(this),window.document.addEventListener(`keydown`,this.documentKeydownListener))},unbindDocumentKeyDownListener:function(){this.documentKeydownListener&&=(window.document.removeEventListener(`keydown`,this.documentKeydownListener),null)},bindOutsideClickListener:function(){var e=this;!this.outsideClickListener&&be()&&(this.outsideClickListener=function(t){e.visible&&!e.selfClick&&!e.isTargetClicked(t)&&(e.visible=!1),e.selfClick=!1},document.addEventListener(`click`,this.outsideClickListener))},unbindOutsideClickListener:function(){this.outsideClickListener&&(document.removeEventListener(`click`,this.outsideClickListener),this.outsideClickListener=null,this.selfClick=!1)},bindScrollListener:function(){var e=this;this.scrollHandler||=new Fe(this.target,function(){e.visible&&=!1}),this.scrollHandler.bindScrollListener()},unbindScrollListener:function(){this.scrollHandler&&this.scrollHandler.unbindScrollListener()},bindResizeListener:function(){var e=this;this.resizeListener||(this.resizeListener=function(){e.visible&&!ge()&&(e.visible=!1)},window.addEventListener(`resize`,this.resizeListener))},unbindResizeListener:function(){this.resizeListener&&=(window.removeEventListener(`resize`,this.resizeListener),null)},bindContentResizeListener:function(){var e=this;this.contentResizeObserver||(this.contentResizeObserver=new ResizeObserver(function(){e.visible&&e.alignOverlay()}),this.contentResizeObserver.observe(this.container))},unbindContentResizeListener:function(){this.contentResizeObserver&&=(this.contentResizeObserver.disconnect(),null)},isTargetClicked:function(e){return this.eventTarget&&(this.eventTarget===e.target||this.eventTarget.contains(e.target))},containerRef:function(e){this.container=e},createStyle:function(){if(!this.styleElement&&!this.isUnstyled){var e;this.styleElement=document.createElement(`style`),this.styleElement.type=`text/css`,Ne(this.styleElement,`nonce`,(e=this.$primevue)==null||(e=e.config)==null||(e=e.csp)==null?void 0:e.nonce),document.head.appendChild(this.styleElement);var t=``;for(var n in this.breakpoints)t+=`
                        @media screen and (max-width: ${n}) {
                            .p-popover[${this.$attrSelector}] {
                                width: ${this.breakpoints[n]} !important;
                            }
                        }
                    `;this.styleElement.innerHTML=t}},destroyStyle:function(){this.styleElement&&=(document.head.removeChild(this.styleElement),null)},onOverlayClick:function(e){q.emit(`overlay-click`,{originalEvent:e,target:this.target})}},directives:{focustrap:le,ripple:ke},components:{Portal:I}},Dt=[`aria-modal`];function Ot(t,n,r,o,c,u){var f=d(`Portal`),p=i(`focustrap`);return e(),S(f,{appendTo:t.appendTo},{default:a(function(){return[b(j,k({name:`p-anchored-overlay`,onEnter:u.onEnter,onLeave:u.onLeave,onAfterLeave:u.onAfterLeave},t.ptm(`transition`)),{default:a(function(){return[c.visible?s((e(),v(`div`,k({key:0,ref:u.containerRef,role:`dialog`,"aria-modal":c.visible,onClick:n[3]||=function(){return u.onOverlayClick&&u.onOverlayClick.apply(u,arguments)},class:t.cx(`root`)},t.ptmi(`root`)),[t.$slots.container?l(t.$slots,`container`,{key:0,closeCallback:u.hide,keydownCallback:function(e){return u.onButtonKeydown(e)}}):(e(),v(`div`,k({key:1,class:t.cx(`content`),onClick:n[0]||=function(){return u.onContentClick&&u.onContentClick.apply(u,arguments)},onMousedown:n[1]||=function(){return u.onContentClick&&u.onContentClick.apply(u,arguments)},onKeydown:n[2]||=function(){return u.onContentKeydown&&u.onContentKeydown.apply(u,arguments)}},t.ptm(`content`)),[l(t.$slots,`default`)],16))],16,Dt)),[[p]]):O(``,!0)]}),_:3},16,[`onEnter`,`onLeave`,`onAfterLeave`])]}),_:3},8,[`appendTo`])}Et.render=Ot;function kt(e,t){return{list:()=>P.get(`/${e}/list`).then(t=>t[e]??[]),create:n=>P.post(`/${e}`,{[t]:{name:n}}),update:(n,r)=>P.put(`/${e}/${n}`,{[t]:{name:r}}),remove:t=>P.delete(`/${e}/${t}`)}}var At=kt(`sizes`,`size`),jt=kt(`colors`,`color`),Mt={class:`w-64`,"data-testid":`item-editor`},Nt={key:0,class:`max-h-60 overflow-y-auto`},Pt=[`onClick`],Ft={key:1,class:`text-center font-bold`},It=g({__name:`ItemEditor`,props:{api:{},items:{},deleteMessage:{}},emits:[`changed`],setup(t,{emit:n}){let r=t,i=n,{t:a}=ee(),o=pe(),{run:s}=We(),l=w(``),d=w(),p=w(``),m=w();async function h(){let e=l.value.trim();e&&await s(()=>r.api.create(e))&&(l.value=``,i(`changed`))}async function g(e){d.value=e.id,p.value=e.name,await f(),m.value?.[0]?.$el.focus()}async function _(e){let t=p.value.trim();if(d.value=void 0,!t)return y(e);t!==e.name&&await s(()=>r.api.update(e.id,t))&&i(`changed`)}let y=e=>o(r.deleteMessage,async()=>{await s(()=>r.api.remove(e.id))&&i(`changed`)});return(n,r)=>(e(),v(`div`,Mt,[b(C(B),{modelValue:l.value,"onUpdate:modelValue":r[0]||=e=>l.value=e,class:`mb-2 w-full`,placeholder:C(a)(`ENTER`),"data-testid":`item-new`,onKeydown:A(N(h,[`prevent`]),[`enter`])},null,8,[`modelValue`,`placeholder`,`onKeydown`]),t.items.length?(e(),v(`ul`,Nt,[(e(!0),v(E,null,c(t.items,t=>(e(),v(`li`,{key:t.id,class:`border-t border-border py-1`},[d.value===t.id?(e(),S(C(B),{key:0,ref_for:!0,ref_key:`editInput`,ref:m,modelValue:p.value,"onUpdate:modelValue":r[1]||=e=>p.value=e,class:`w-full`,placeholder:C(a)(`ENTER`),"data-testid":`item-edit`,onKeydown:[A(N(e=>_(t),[`prevent`]),[`enter`]),r[2]||=A(e=>d.value=void 0,[`esc`])]},null,8,[`modelValue`,`placeholder`,`onKeydown`])):(e(),v(`button`,{key:1,type:`button`,class:`w-full cursor-pointer text-left`,"data-testid":`item-name`,onClick:e=>g(t)},u(t.name),9,Pt))]))),128))])):(e(),v(`p`,Ft,u(C(a)(`NO_RECORDS_FOUND`)),1))]))}}),Lt={class:`flex gap-2`},Rt={class:`flex gap-2`},zt={class:`flex gap-2`},Bt={class:`mt-4 flex flex-wrap gap-4`,"data-testid":`product-images`},Vt={class:`mb-1 flex cursor-pointer items-center justify-center gap-1 text-sm`},Ht=[`checked`,`aria-label`,`onChange`],Ut=[`onClick`],Wt=[`src`],Gt=g({__name:`ProductEditor`,props:t({collectionSlug:{},product:{},startTab:{}},{visible:{type:Boolean,required:!0},visibleModifiers:{}}),emits:t([`closed`],[`update:visible`]),setup(t,{emit:n}){let r=t,i=h(t,`visible`),o=n,s=te[0],{t:l}=ee(),d=He(),f=pe(),{busy:p,run:g}=We(),T=w(),O=w(`basic`),k=w([]),A=w([]),j=y({name:``,description:``,details_text:``,published:!1,is_top:!1,size_ids:[],color_ids:[],price:null,currency:s}),M=w(),N=w();async function P(){k.value=await g(()=>At.list())??[]}async function ne(){A.value=await g(()=>jt.list())??[]}function ie(){let e=r.product;T.value=e,O.value=r.startTab??`basic`,j.name=e?.name??``,j.description=e?.description??``,j.details_text=e?.details_text??``,j.published=!!e?.published,j.is_top=!!e?.is_top,j.size_ids=[...e?.size_ids??[]],j.color_ids=[...e?.color_ids??[]],j.price=e?.price??null,j.currency=e?.currency??s,P(),ne()}m(i,e=>e&&ie(),{immediate:!0});let oe=D(()=>!!T.value),se=D(()=>j.name.trim()!==``),F=()=>({...j,currency:j.price?j.currency:null}),I=D(()=>T.value?.images??[]);async function R(){let e=T.value;if(e){if(!await g(()=>X.update(r.collectionSlug,e.slug,F())))return;d.updated(`PRODUCT`),i.value=!1}else{let e=await g(()=>X.create(r.collectionSlug,F()));if(!e)return;T.value=e,d.created(`PRODUCT`),O.value=`images`}}async function z(e){let t=T.value;if(!t||e.is_cover)return;let n=await g(()=>Je.makeCover(r.collectionSlug,t.slug,e.id));n&&(T.value=n,d.imageMadeCover())}async function ce(e){let t=T.value;if(!t)return;let n=await g(()=>Je.upload(r.collectionSlug,t.slug,e));n&&(T.value={...t,images:n.images},d.imageUploaded(),n.images.length===1&&n.images[0]&&await z(n.images[0]))}let le=e=>f(`DELETE_IMAGE_MESSAGE`,async()=>{let t=T.value;if(!t)return;let n=await g(()=>Je.remove(r.collectionSlug,t.slug,e.id));n&&(T.value=n,d.imageDeleted())});return(t,n)=>(e(),S(ae,{visible:i.value,"onUpdate:visible":n[11]||=e=>i.value=e,tab:O.value,"onUpdate:tab":n[12]||=e=>O.value=e,title:`PRODUCT`,"is-edit":oe.value,saving:C(p),"can-save":se.value,"image-tab":``,onSave:R,onClose:n[13]||=e=>o(`closed`)},{basic:a(()=>[b(J,{label:C(l)(`NAME`),for:`product-name`,required:``},{default:a(()=>[b(C(B),{id:`product-name`,modelValue:j.name,"onUpdate:modelValue":n[0]||=e=>j.name=e,class:`w-full`,placeholder:C(l)(`ENTER_PRODUCT_NAME`),autofocus:``},null,8,[`modelValue`,`placeholder`])]),_:1},8,[`label`]),b(J,{label:C(l)(`DESCRIPTION`),for:`product-description`},{default:a(()=>[b(C(Ue),{id:`product-description`,modelValue:j.description,"onUpdate:modelValue":n[1]||=e=>j.description=e,rows:`4`,class:`w-full`,placeholder:C(l)(`ENTER_DESCRIPTION`)},null,8,[`modelValue`,`placeholder`])]),_:1},8,[`label`]),b(J,{label:C(l)(`DETAILS_FABRIC`),for:`product-details-text`},{default:a(()=>[b(C(Ue),{id:`product-details-text`,modelValue:j.details_text,"onUpdate:modelValue":n[2]||=e=>j.details_text=e,rows:`3`,class:`w-full`,placeholder:C(l)(`ENTER_DETAILS_TEXT`)},null,8,[`modelValue`,`placeholder`])]),_:1},8,[`label`]),b(J,{label:C(l)(`SIZE`),for:`product-sizes`},{default:a(()=>[_(`div`,Lt,[b(C(ft),{modelValue:j.size_ids,"onUpdate:modelValue":n[3]||=e=>j.size_ids=e,"input-id":`product-sizes`,options:k.value,"option-label":`name`,"option-value":`id`,placeholder:C(l)(`CHOOSE`),display:`chip`,class:`min-w-0 flex-1`},null,8,[`modelValue`,`options`,`placeholder`]),b(C(L),{label:C(l)(`ADD_SIZE`),severity:`secondary`,outlined:``,"data-testid":`add-size`,onClick:n[4]||=e=>M.value?.toggle(e)},null,8,[`label`])]),b(C(Et),{ref_key:`sizePopover`,ref:M},{default:a(()=>[b(It,{api:C(At),items:k.value,"delete-message":`DELETE_SIZE_MESSAGE`,onChanged:P},null,8,[`api`,`items`])]),_:1},512)]),_:1},8,[`label`]),b(J,{label:C(l)(`COLOR`),for:`product-colors`},{default:a(()=>[_(`div`,Rt,[b(C(ft),{modelValue:j.color_ids,"onUpdate:modelValue":n[5]||=e=>j.color_ids=e,"input-id":`product-colors`,options:A.value,"option-label":`name`,"option-value":`id`,placeholder:C(l)(`CHOOSE`),display:`chip`,class:`min-w-0 flex-1`},null,8,[`modelValue`,`options`,`placeholder`]),b(C(L),{label:C(l)(`ADD_COLOR`),severity:`secondary`,outlined:``,"data-testid":`add-color`,onClick:n[6]||=e=>N.value?.toggle(e)},null,8,[`label`])]),b(C(Et),{ref_key:`colorPopover`,ref:N},{default:a(()=>[b(It,{api:C(jt),items:A.value,"delete-message":`DELETE_COLOR_MESSAGE`,onChanged:ne},null,8,[`api`,`items`])]),_:1},512)]),_:1},8,[`label`]),b(J,{label:C(l)(`PRICE`),for:`product-price`},{default:a(()=>[_(`div`,zt,[b(C(re),{modelValue:j.price,"onUpdate:modelValue":n[7]||=e=>j.price=e,"input-id":`product-price`,min:1,"max-fraction-digits":0,"use-grouping":``,class:`min-w-0 flex-1`,"input-class":`w-full`},null,8,[`modelValue`]),b(C(Be),{modelValue:j.currency,"onUpdate:modelValue":n[8]||=e=>j.currency=e,"input-id":`product-currency`,options:[...C(te)],"aria-label":C(l)(`CURRENCY`),disabled:!j.price,class:`w-28`},null,8,[`modelValue`,`options`,`aria-label`,`disabled`])])]),_:1},8,[`label`]),b(J,{label:C(l)(`PUBLISHED`),for:`product-published`},{default:a(()=>[b(C(fe),{modelValue:j.published,"onUpdate:modelValue":n[9]||=e=>j.published=e,"input-id":`product-published`,binary:``},null,8,[`modelValue`])]),_:1},8,[`label`]),b(J,{label:C(l)(`TOP_PRODUCT`),for:`product-top`},{default:a(()=>[b(C(fe),{modelValue:j.is_top,"onUpdate:modelValue":n[10]||=e=>j.is_top=e,"input-id":`product-top`,binary:``},null,8,[`modelValue`])]),_:1},8,[`label`])]),images:a(()=>[b(Ge,{uploading:C(p),onUpload:ce},null,8,[`uploading`]),_(`div`,Bt,[(e(!0),v(E,null,c(I.value,t=>(e(),v(`div`,{key:t.id,class:`w-40 text-center`,"data-testid":`product-image`},[_(`label`,Vt,[_(`input`,{type:`radio`,name:`cover`,checked:!!t.is_cover,"aria-label":t.is_cover?C(l)(`COVER`):C(l)(`MAKE_COVER`),"data-testid":`image-cover`,onChange:e=>z(t)},null,40,Ht),x(` `+u(t.is_cover?C(l)(`COVER`):C(l)(`MAKE_COVER`)),1)]),_(`button`,{type:`button`,class:`mb-1 block w-full cursor-pointer border border-border p-1`,onClick:e=>z(t)},[_(`img`,{src:t.url,alt:``,class:`mx-auto max-h-40 max-w-full`},null,8,Wt)],8,Ut),b(C(L),{label:C(l)(`DELETE`),severity:`danger`,size:`small`,"data-testid":`image-delete`,onClick:e=>le(t)},null,8,[`label`,`onClick`])]))),128))])]),_:1},8,[`visible`,`tab`,`is-edit`,`saving`,`can-save`]))}}),Kt=g({__name:`CollectionProductsView`,setup(t){let r=[{field:`cover_image`,header:`COVER`,kind:`image`,width:`120px`},{field:`name`,header:`NAME`,sortable:!0},{field:`description`,header:`DESCRIPTION`,sortable:!0},{field:`price`,header:`PRICE`,kind:`price`,sortable:!0,width:`140px`},{field:`updated_at`,header:`EDIT_DATE`,kind:`date`,sortable:!0,width:`200px`}],i=M(),o=He(),s=pe(),{run:c}=We(),l=D(()=>String(i.params.collectionId)),u=se({basePath:()=>`/collection/${encodeURIComponent(l.value)}/products`,sortFields:[`name`,`description`,`price`,`published`,`updated_at`]}),d=Ke(async()=>{let e=await ne.get(l.value);return{parentName:e.name,items:e.products??[]}},u,`name`);n(()=>c(d.reload)),m(l,()=>c(d.reload));let f=w(!1),p=w(),h=w(`basic`);async function g(e,t){let n=e?await c(()=>X.get(l.value,e.slug)):void 0;(!e||n)&&(p.value=n,h.value=t,f.value=!0)}let _=e=>s(`DELETE_PRODUCT_MESSAGE`,async()=>{await c(()=>X.remove(l.value,e.slug))&&(o.deleted(`PRODUCT`),await c(d.reload))});async function y(e,t){await c(()=>X.update(l.value,e.slug,{name:e.name,description:e.description??void 0,is_top:e.is_top,size_ids:e.size_ids,color_ids:e.color_ids,published:t}))&&(e.published=t,o.published(`PRODUCT`,t))}return(t,n)=>(e(),v(E,null,[b(F,{title:`PRODUCTS`,"parent-kind":`COLLECTION`,"parent-name":C(d).parentName.value},null,8,[`parent-name`]),b(oe,{"search-input":C(u).searchInput.value,"onUpdate:searchInput":n[2]||=e=>C(u).searchInput.value=e,"search-placeholder":`SEARCH_BY_NAME`,"add-label":`ADD_PRODUCT`,onSearch:C(u).search,onClear:C(u).clearSearch,onAdd:n[3]||=e=>g(void 0,`basic`)},{default:a(()=>[b(ie,{columns:r,rows:C(d).rows.value,"total-count":C(d).totalCount.value,"sort-by":C(u).sortBy.value,"sort-direction":C(u).sortDirection.value,loading:C(d).loading.value,"toggle-published":y,published:``,upload:``,onSort:C(u).sort,onEdit:n[0]||=e=>g(e,`basic`),onUpload:n[1]||=e=>g(e,`images`),onDelete:_},null,8,[`rows`,`total-count`,`sort-by`,`sort-direction`,`loading`,`onSort`])]),_:1},8,[`search-input`,`onSearch`,`onClear`]),b(Gt,{visible:f.value,"onUpdate:visible":n[4]||=e=>f.value=e,"collection-slug":l.value,product:p.value,"start-tab":h.value,onClosed:n[5]||=e=>C(c)(C(d).reload)},null,8,[`visible`,`collection-slug`,`product`,`start-tab`])],64))}});export{Kt as default};
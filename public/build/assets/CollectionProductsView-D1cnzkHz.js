import{$,B as ne,C as st,Ct as I,E as i,F as a,H as o,I as s,J as c,L as l,M as u,N,Q,R as p,U,W as e,Y,Z,a as v,bt as y,et as b,gt as x,j as P,l as C,lt as w,mt as ee,nt as T,ot as te,q as t,rt as E,st as D,tt as O,ut as k,v as re,xt as ie,yt as A,z}from"./vue-router-BXq_ilWU.js";import{t as ae}from"./collections-fWdrIj5M.js";import{a as oe,i as M,n as se,r as ce,t as le}from"./useListState-UuFA_JFr.js";import{t as d}from"./PageHeading-BBXoD5I8.js";import{$ as ue,A as de,E as dt,G as un,H as rn,J as rt,K as it,M as at,N as on,S,Y as F,_ as n,a as r,b as ct,c as lt,d as ut,dt as L,et,ft as en,ht as R,l as tn,n as nn,nt,o as an,ot,p as sn,pt as j,r as cn,rt as B,s as ln,st as V,tt,x as dn,z as er}from"./admin-CQCtFkxl.js";import{n as H,t as m}from"./useConfirm-CmPHaiy0.js";import{t as W}from"./inputtext-Dv4VEICu.js";import{a as tr,c as nr,i as rr,n as ir,o as ar,r as G,s as or,t as sr}from"./select-C4AzxpiP.js";import{n as cr,t as lr}from"./useNotify-CNrQI2_Y.js";import{t as ur}from"./textarea-BOKV8BwB.js";import{t as dr}from"./useBusy-BhB4XgJW.js";import{t as K}from"./FormRow-Bt7XmG8I.js";import{t as ei}from"./ImageUrlField-BqLaGT5L.js";import{t as ti}from"./useEmbeddedList-BRLtsXq3.js";var ni=e=>`/collections/${encodeURIComponent(e)}/products`,q=(e,t)=>`${ni(e)}/${encodeURIComponent(t)}`,J={get:(e,t)=>C.get(q(e,t)),create:(e,t)=>C.post(ni(e),{product:t}),update:(e,t,n)=>C.put(q(e,t),{product:n}),remove:(e,t)=>C.delete(q(e,t))},g={upload:(e,t,n)=>C.post(`${q(e,t)}/images/upload`,{image:{url:n}}),makeCover:(e,t,n)=>C.patch(`${q(e,t)}/images/${n}/make_cover`),remove:(e,t,n)=>C.delete(`${q(e,t)}/images/${n}`)},ri=n.extend({name:`chip`,style:`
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
`,classes:{root:`p-chip p-component`,image:`p-chip-image`,icon:`p-chip-icon`,label:`p-chip-label`,removeIcon:`p-chip-remove-icon`}}),ii={name:`Chip`,extends:{name:`BaseChip`,extends:sn,props:{label:{type:[String,Number],default:null},icon:{type:String,default:null},image:{type:String,default:null},removable:{type:Boolean,default:!1},removeIcon:{type:String,default:void 0}},style:ri,provide:function(){return{$pcChip:this,$parentInstance:this}}},inheritAttrs:!1,emits:[`remove`],data:function(){return{visible:!0}},methods:{onKeydown:function(e){(e.key===`Enter`||e.key===`Backspace`)&&this.close(e)},close:function(e){this.visible=!1,this.$emit(`remove`,e)}},computed:{dataP:function(){return B({removable:this.removable})}},components:{TimesCircleIcon:nn}},ai=[`aria-label`,`data-p`],oi=[`src`];ii.render=function(e,t,n,r,i,a){return i.visible?(Q(),z(`div`,c({key:0,class:e.cx(`root`),"aria-label":e.label},e.ptmi(`root`),{"data-p":a.dataP}),[b(e.$slots,`default`,{},function(){return[e.image?(Q(),z(`img`,c({key:0,src:e.image},e.ptm(`image`),{class:e.cx(`image`)}),null,16,oi)):e.$slots.icon?(Q(),l(E(e.$slots.icon),c({key:1,class:e.cx(`icon`)},e.ptm(`icon`)),null,16,[`class`])):e.icon?(Q(),z(`span`,c({key:2,class:[e.cx(`icon`),e.icon]},e.ptm(`icon`)),null,16)):p(``,!0),e.label===null?p(``,!0):(Q(),z(`div`,c({key:3,class:e.cx(`label`)},e.ptm(`label`)),I(e.label),17))]}),e.removable?b(e.$slots,`removeicon`,{key:0,removeCallback:a.close,keydownCallback:a.onKeydown},function(){return[(Q(),l(E(e.removeIcon?`span`:`TimesCircleIcon`),c({class:[e.cx(`removeIcon`),e.removeIcon],onClick:a.close,onKeydown:a.onKeydown},e.ptm(`removeIcon`)),null,16,[`class`,`onClick`,`onKeydown`]))]}):p(``,!0)],16,ai)):p(``,!0)};var si=n.extend({name:`multiselect`,style:`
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
`,classes:{root:function(e){var t=e.instance,n=e.props;return[`p-multiselect p-component p-inputwrapper`,{"p-multiselect-display-chip":n.display===`chip`,"p-disabled":n.disabled,"p-invalid":t.$invalid,"p-variant-filled":t.$variant===`filled`,"p-focus":t.focused,"p-inputwrapper-filled":t.$filled,"p-inputwrapper-focus":t.focused||t.overlayVisible,"p-multiselect-open":t.overlayVisible,"p-multiselect-fluid":t.$fluid,"p-multiselect-sm p-inputfield-sm":n.size===`small`,"p-multiselect-lg p-inputfield-lg":n.size===`large`}]},labelContainer:`p-multiselect-label-container`,label:function(e){var t=e.instance,n=e.props;return[`p-multiselect-label`,{"p-placeholder":t.label===n.placeholder,"p-multiselect-label-empty":!n.placeholder&&!t.$filled}]},clearIcon:`p-multiselect-clear-icon`,chipItem:`p-multiselect-chip-item`,pcChip:`p-multiselect-chip`,chipIcon:`p-multiselect-chip-icon`,dropdown:`p-multiselect-dropdown`,loadingIcon:`p-multiselect-loading-icon`,dropdownIcon:`p-multiselect-dropdown-icon`,overlay:`p-multiselect-overlay p-component`,header:`p-multiselect-header`,pcFilterContainer:`p-multiselect-filter-container`,pcFilter:`p-multiselect-filter`,listContainer:`p-multiselect-list-container`,list:`p-multiselect-list`,optionGroup:`p-multiselect-option-group`,option:function(e){var t=e.instance,n=e.option,r=e.index,i=e.getItemOptions,a=e.props;return[`p-multiselect-option`,{"p-multiselect-option-selected":t.isSelected(n)&&a.highlightOnSelect,"p-focus":t.focusedOptionIndex===t.getOptionIndex(r,i),"p-disabled":t.isOptionDisabled(n)}]},emptyMessage:`p-multiselect-empty-message`},inlineStyles:{root:function(e){return{position:e.props.appendTo===`self`?`relative`:void 0}}}});function X(e){"@babel/helpers - typeof";return X=typeof Symbol==`function`&&typeof Symbol.iterator==`symbol`?function(e){return typeof e}:function(e){return e&&typeof Symbol==`function`&&e.constructor===Symbol&&e!==Symbol.prototype?`symbol`:typeof e},X(e)}function ci(e,t){var n=Object.keys(e);if(Object.getOwnPropertySymbols){var r=Object.getOwnPropertySymbols(e);t&&(r=r.filter(function(t){return Object.getOwnPropertyDescriptor(e,t).enumerable})),n.push.apply(n,r)}return n}function li(e){for(var t=1;t<arguments.length;t++){var n=arguments[t]==null?{}:arguments[t];t%2?ci(Object(n),!0).forEach(function(t){_(e,t,n[t])}):Object.getOwnPropertyDescriptors?Object.defineProperties(e,Object.getOwnPropertyDescriptors(n)):ci(Object(n)).forEach(function(t){Object.defineProperty(e,t,Object.getOwnPropertyDescriptor(n,t))})}return e}function _(e,t,n){return(t=function(e){var t=function(e,t){if(X(e)!=`object`||!e)return e;var n=e[Symbol.toPrimitive];if(n!==void 0){var r=n.call(e,t);if(X(r)!=`object`)return r;throw TypeError(`@@toPrimitive must return a primitive value.`)}return String(e)}(e,`string`);return X(t)==`symbol`?t:t+``}(t))in e?Object.defineProperty(e,t,{value:n,enumerable:!0,configurable:!0,writable:!0}):e[t]=n,e}function ui(e){return function(e){if(Array.isArray(e))return di(e)}(e)||function(e){if(typeof Symbol<`u`&&e[Symbol.iterator]!=null||e[`@@iterator`]!=null)return Array.from(e)}(e)||function(e,t){if(e){if(typeof e==`string`)return di(e,t);var n={}.toString.call(e).slice(8,-1);return n===`Object`&&e.constructor&&(n=e.constructor.name),n===`Map`||n===`Set`?Array.from(e):n===`Arguments`||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)?di(e,t):void 0}}(e)||function(){throw TypeError(`Invalid attempt to spread non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}()}function di(e,t){(t==null||t>e.length)&&(t=e.length);for(var n=0,r=Array(t);n<t;n++)r[n]=e[n];return r}var ea={name:`MultiSelect`,extends:{name:`BaseMultiSelect`,extends:cr,props:{options:Array,optionLabel:null,optionValue:null,optionDisabled:null,optionGroupLabel:null,optionGroupChildren:null,scrollHeight:{type:String,default:`14rem`},placeholder:String,inputId:{type:String,default:null},panelClass:{type:String,default:null},panelStyle:{type:null,default:null},overlayClass:{type:String,default:null},overlayStyle:{type:null,default:null},dataKey:null,showClear:{type:Boolean,default:!1},clearIcon:{type:String,default:void 0},resetFilterOnClear:{type:Boolean,default:!1},filter:Boolean,filterPlaceholder:String,filterLocale:String,filterMatchMode:{type:String,default:`contains`},filterFields:{type:Array,default:null},appendTo:{type:[String,Object],default:`body`},display:{type:String,default:`comma`},selectedItemsLabel:{type:String,default:null},maxSelectedLabels:{type:Number,default:null},selectionLimit:{type:Number,default:null},showToggleAll:{type:Boolean,default:!0},loading:{type:Boolean,default:!1},checkboxIcon:{type:String,default:void 0},dropdownIcon:{type:String,default:void 0},filterIcon:{type:String,default:void 0},loadingIcon:{type:String,default:void 0},removeTokenIcon:{type:String,default:void 0},chipIcon:{type:String,default:void 0},selectAll:{type:Boolean,default:null},resetFilterOnHide:{type:Boolean,default:!1},virtualScrollerOptions:{type:Object,default:null},autoOptionFocus:{type:Boolean,default:!1},autoFilterFocus:{type:Boolean,default:!1},focusOnHover:{type:Boolean,default:!0},highlightOnSelect:{type:Boolean,default:!1},filterMessage:{type:String,default:null},selectionMessage:{type:String,default:null},emptySelectionMessage:{type:String,default:null},emptyFilterMessage:{type:String,default:null},emptyMessage:{type:String,default:null},tabindex:{type:Number,default:0},ariaLabel:{type:String,default:null},ariaLabelledby:{type:String,default:null}},style:si,provide:function(){return{$pcMultiSelect:this,$parentInstance:this}}},inheritAttrs:!1,emits:[`change`,`focus`,`blur`,`before-show`,`before-hide`,`show`,`hide`,`filter`,`selectall-change`],inject:{$pcFluid:{default:null}},outsideClickListener:null,scrollHandler:null,resizeListener:null,overlay:null,list:null,virtualScroller:null,startRangeIndex:-1,searchTimeout:null,searchValue:``,selectOnFocus:!1,data:function(){return{clicked:!1,focused:!1,focusedOptionIndex:-1,filterValue:null,overlayVisible:!1}},watch:{options:function(){this.autoUpdateModel()}},mounted:function(){this.autoUpdateModel()},beforeUnmount:function(){this.unbindOutsideClickListener(),this.unbindResizeListener(),this.scrollHandler&&=(this.scrollHandler.destroy(),null),this.overlay&&=(S.clear(this.overlay),null)},methods:{getOptionIndex:function(e,t){return this.virtualScrollerDisabled?e:t&&t(e).index},getOptionLabel:function(e){return this.optionLabel?j(e,this.optionLabel):e},getOptionValue:function(e){return this.optionValue?j(e,this.optionValue):e},getOptionRenderKey:function(e,t){return this.dataKey?j(e,this.dataKey):this.getOptionLabel(e)+`_${t}`},getHeaderCheckboxPTOptions:function(e){return this.ptm(e,{context:{selected:this.allSelected}})},getCheckboxPTOptions:function(e,t,n,r){return this.ptm(r,{context:{selected:this.isSelected(e),focused:this.focusedOptionIndex===this.getOptionIndex(n,t),disabled:this.isOptionDisabled(e)}})},isOptionDisabled:function(e){return this.maxSelectionLimitReached&&!this.isSelected(e)?!0:this.optionDisabled?j(e,this.optionDisabled):!1},isOptionGroup:function(e){return!!(this.optionGroupLabel&&e.optionGroup&&e.group)},getOptionGroupLabel:function(e){return j(e,this.optionGroupLabel)},getOptionGroupChildren:function(e){return j(e,this.optionGroupChildren)},getAriaPosInset:function(e){var t=this;return(this.optionGroupLabel?e-this.visibleOptions.slice(0,e).filter(function(e){return t.isOptionGroup(e)}).length:e)+1},show:function(e){this.$emit(`before-show`),this.overlayVisible=!0,this.focusedOptionIndex=this.focusedOptionIndex===-1?this.autoOptionFocus?this.findFirstFocusedOptionIndex():this.findSelectedOptionIndex():this.focusedOptionIndex,e&&F(this.$refs.focusInput)},hide:function(e){var t=this,n=function(){t.$emit(`before-hide`),t.overlayVisible=!1,t.clicked=!1,t.focusedOptionIndex=-1,t.searchValue=``,t.resetFilterOnHide&&(t.filterValue=null),e&&F(t.$refs.focusInput)};setTimeout(function(){n()},0)},onFocus:function(e){this.disabled||(this.focused=!0,this.overlayVisible&&(this.focusedOptionIndex=this.focusedOptionIndex===-1?this.autoOptionFocus?this.findFirstFocusedOptionIndex():this.findSelectedOptionIndex():this.focusedOptionIndex,!this.autoFilterFocus&&this.scrollInView(this.focusedOptionIndex)),this.$emit(`focus`,e))},onBlur:function(e){var t,n;this.clicked=!1,this.focused=!1,this.focusedOptionIndex=-1,this.searchValue=``,this.$emit(`blur`,e),(t=(n=this.formField).onBlur)==null||t.call(n)},onKeyDown:function(e){var t=this;if(this.disabled)e.preventDefault();else{var n=e.metaKey||e.ctrlKey;switch(e.code){case`ArrowDown`:this.onArrowDownKey(e);break;case`ArrowUp`:this.onArrowUpKey(e);break;case`Home`:this.onHomeKey(e);break;case`End`:this.onEndKey(e);break;case`PageDown`:this.onPageDownKey(e);break;case`PageUp`:this.onPageUpKey(e);break;case`Enter`:case`NumpadEnter`:case`Space`:this.onEnterKey(e);break;case`Escape`:this.onEscapeKey(e);break;case`Tab`:this.onTabKey(e);break;case`ShiftLeft`:case`ShiftRight`:this.onShiftKey(e);break;default:if(e.code===`KeyA`&&n){var r=this.visibleOptions.filter(function(e){return t.isValidOption(e)}).map(function(e){return t.getOptionValue(e)});this.updateModel(e,r),e.preventDefault();break}!n&&ot(e.key)&&(!this.overlayVisible&&this.show(),this.searchOptions(e),e.preventDefault())}this.clicked=!1}},onContainerClick:function(e){this.disabled||this.loading||e.target.tagName===`INPUT`||e.target.getAttribute(`data-pc-section`)===`clearicon`||e.target.closest(`[data-pc-section="clearicon"]`)||(this.overlay&&this.overlay.contains(e.target)||(this.overlayVisible?this.hide(!0):this.show(!0)),this.clicked=!0)},onClearClick:function(e){this.updateModel(e,[]),this.resetFilterOnClear&&(this.filterValue=null)},onFirstHiddenFocus:function(e){var t=e.relatedTarget===this.$refs.focusInput?tt(this.overlay,`:not([data-p-hidden-focusable="true"])`):this.$refs.focusInput;F(t)},onLastHiddenFocus:function(e){var t=e.relatedTarget===this.$refs.focusInput?on(this.overlay,`:not([data-p-hidden-focusable="true"])`):this.$refs.focusInput;F(t)},onOptionSelect:function(e,t){var n=this,r=arguments.length>2&&arguments[2]!==void 0?arguments[2]:-1,i=arguments.length>3&&arguments[3]!==void 0&&arguments[3];if(!(this.disabled||this.isOptionDisabled(t))){var a=this.isSelected(t),o=null;o=a?this.d_value.filter(function(e){return!L(e,n.getOptionValue(t),n.equalityKey)}):[].concat(ui(this.d_value||[]),[this.getOptionValue(t)]),this.updateModel(e,o),r!==-1&&(this.focusedOptionIndex=r),i&&F(this.$refs.focusInput)}},onOptionMouseMove:function(e,t){this.focusOnHover&&this.changeFocusedOptionIndex(e,t)},onOptionSelectRange:function(e){var t=this,n=arguments.length>1&&arguments[1]!==void 0?arguments[1]:-1,r=arguments.length>2&&arguments[2]!==void 0?arguments[2]:-1;if(n===-1&&(n=this.findNearestSelectedOptionIndex(r,!0)),r===-1&&(r=this.findNearestSelectedOptionIndex(n)),n!==-1&&r!==-1){var i=Math.min(n,r),a=Math.max(n,r),o=this.visibleOptions.slice(i,a+1).filter(function(e){return t.isValidOption(e)}).map(function(e){return t.getOptionValue(e)});this.updateModel(e,o)}},onFilterChange:function(e){var t=e.target.value;this.filterValue=t,this.focusedOptionIndex=-1,this.$emit(`filter`,{originalEvent:e,value:t}),!this.virtualScrollerDisabled&&this.virtualScroller.scrollToIndex(0)},onFilterKeyDown:function(e){switch(e.code){case`ArrowDown`:this.onArrowDownKey(e);break;case`ArrowUp`:this.onArrowUpKey(e,!0);break;case`ArrowLeft`:case`ArrowRight`:this.onArrowLeftKey(e,!0);break;case`Home`:this.onHomeKey(e,!0);break;case`End`:this.onEndKey(e,!0);break;case`Enter`:case`NumpadEnter`:this.onEnterKey(e);break;case`Escape`:this.onEscapeKey(e);break;case`Tab`:this.onTabKey(e,!0)}},onFilterBlur:function(){this.focusedOptionIndex=-1},onFilterUpdated:function(){this.overlayVisible&&this.alignOverlay()},onOverlayClick:function(e){G.emit(`overlay-click`,{originalEvent:e,target:this.$el})},onOverlayKeyDown:function(e){e.code===`Escape`&&this.onEscapeKey(e)},onArrowDownKey:function(e){if(!this.overlayVisible)this.show();else{var t=this.focusedOptionIndex===-1?this.clicked?this.findFirstOptionIndex():this.findFirstFocusedOptionIndex():this.findNextOptionIndex(this.focusedOptionIndex);e.shiftKey&&this.onOptionSelectRange(e,this.startRangeIndex,t),this.changeFocusedOptionIndex(e,t)}e.preventDefault()},onArrowUpKey:function(e){var t=arguments.length>1&&arguments[1]!==void 0&&arguments[1];if(e.altKey&&!t)this.focusedOptionIndex!==-1&&this.onOptionSelect(e,this.visibleOptions[this.focusedOptionIndex]),this.overlayVisible&&this.hide(),e.preventDefault();else{var n=this.focusedOptionIndex===-1?this.clicked?this.findLastOptionIndex():this.findLastFocusedOptionIndex():this.findPrevOptionIndex(this.focusedOptionIndex);e.shiftKey&&this.onOptionSelectRange(e,n,this.startRangeIndex),this.changeFocusedOptionIndex(e,n),!this.overlayVisible&&this.show(),e.preventDefault()}},onArrowLeftKey:function(e){arguments.length>1&&arguments[1]!==void 0&&arguments[1]&&(this.focusedOptionIndex=-1)},onHomeKey:function(e){if(arguments.length>1&&arguments[1]!==void 0&&arguments[1]){var t=e.currentTarget;e.shiftKey?t.setSelectionRange(0,e.target.selectionStart):(t.setSelectionRange(0,0),this.focusedOptionIndex=-1)}else{var n=e.metaKey||e.ctrlKey,r=this.findFirstOptionIndex();e.shiftKey&&n&&this.onOptionSelectRange(e,r,this.startRangeIndex),this.changeFocusedOptionIndex(e,r),!this.overlayVisible&&this.show()}e.preventDefault()},onEndKey:function(e){if(arguments.length>1&&arguments[1]!==void 0&&arguments[1]){var t=e.currentTarget;if(e.shiftKey)t.setSelectionRange(e.target.selectionStart,t.value.length);else{var n=t.value.length;t.setSelectionRange(n,n),this.focusedOptionIndex=-1}}else{var r=e.metaKey||e.ctrlKey,i=this.findLastOptionIndex();e.shiftKey&&r&&this.onOptionSelectRange(e,this.startRangeIndex,i),this.changeFocusedOptionIndex(e,i),!this.overlayVisible&&this.show()}e.preventDefault()},onPageUpKey:function(e){this.scrollInView(0),e.preventDefault()},onPageDownKey:function(e){this.scrollInView(this.visibleOptions.length-1),e.preventDefault()},onEnterKey:function(e){this.overlayVisible?this.focusedOptionIndex!==-1&&(e.shiftKey?this.onOptionSelectRange(e,this.focusedOptionIndex):this.onOptionSelect(e,this.visibleOptions[this.focusedOptionIndex])):(this.focusedOptionIndex=-1,this.onArrowDownKey(e)),e.preventDefault()},onEscapeKey:function(e){this.overlayVisible&&(this.hide(!0),e.stopPropagation()),e.preventDefault()},onTabKey:function(e){arguments.length>1&&arguments[1]!==void 0&&arguments[1]||(this.overlayVisible&&this.hasFocusableElements()?(F(e.shiftKey?this.$refs.lastHiddenFocusableElementOnOverlay:this.$refs.firstHiddenFocusableElementOnOverlay),e.preventDefault()):(this.focusedOptionIndex!==-1&&this.onOptionSelect(e,this.visibleOptions[this.focusedOptionIndex]),this.overlayVisible&&this.hide(this.filter)))},onShiftKey:function(){this.startRangeIndex=this.focusedOptionIndex},onOverlayEnter:function(e){S.set(`overlay`,e,this.$primevue.config.zIndex.overlay),er(e,{position:`absolute`,top:`0`}),this.alignOverlay(),this.scrollInView(),this.autoFilterFocus&&F(this.$refs.filterInput.$el),this.autoUpdateModel(),this.$attrSelector&&e.setAttribute(this.$attrSelector,``)},onOverlayAfterEnter:function(){this.bindOutsideClickListener(),this.bindScrollListener(),this.bindResizeListener(),this.$emit(`show`)},onOverlayLeave:function(e){e.style.pointerEvents=`none`,this.unbindOutsideClickListener(),this.unbindScrollListener(),this.unbindResizeListener(),this.$emit(`hide`),this.overlay=null},onOverlayAfterLeave:function(e){S.clear(e)},alignOverlay:function(){this.appendTo===`self`?de(this.overlay,this.$el):(this.overlay.style.minWidth=et(this.$el)+`px`,dt(this.overlay,this.$el))},bindOutsideClickListener:function(){var e=this;this.outsideClickListener||(this.outsideClickListener=function(t){e.overlayVisible&&e.isOutsideClicked(t)&&e.hide()},document.addEventListener(`click`,this.outsideClickListener,!0))},unbindOutsideClickListener:function(){this.outsideClickListener&&=(document.removeEventListener(`click`,this.outsideClickListener,!0),null)},bindScrollListener:function(){var e=this;this.scrollHandler||=new nr(this.$refs.container,function(){e.overlayVisible&&e.hide()}),this.scrollHandler.bindScrollListener()},unbindScrollListener:function(){this.scrollHandler&&this.scrollHandler.unbindScrollListener()},bindResizeListener:function(){var e=this;this.resizeListener||(this.resizeListener=function(){e.overlayVisible&&!un()&&e.hide()},window.addEventListener(`resize`,this.resizeListener))},unbindResizeListener:function(){this.resizeListener&&=(window.removeEventListener(`resize`,this.resizeListener),null)},isOutsideClicked:function(e){return!(this.$el.isSameNode(e.target)||this.$el.contains(e.target)||this.overlay&&this.overlay.contains(e.target))},getLabelByValue:function(e){var t=this,n=(this.optionGroupLabel?this.flatOptions(this.options):this.options||[]).find(function(n){return!t.isOptionGroup(n)&&L(t.getOptionValue(n),e,t.equalityKey)});return this.getOptionLabel(n)},getSelectedItemsLabel:function(){var e=/{(.*?)}/,t=this.selectedItemsLabel||this.$primevue.config.locale.selectionMessage;return e.test(t)?t.replace(t.match(e)[0],this.d_value.length+``):t},onToggleAll:function(e){var t=this;if(this.selectAll!==null)this.$emit(`selectall-change`,{originalEvent:e,checked:!this.allSelected});else{var n=this.allSelected?[]:this.visibleOptions.filter(function(e){return t.isValidOption(e)}).map(function(e){return t.getOptionValue(e)});this.updateModel(e,n)}},removeOption:function(e,t){var n=this;e.stopPropagation();var r=this.d_value.filter(function(e){return!L(e,t,n.equalityKey)});this.updateModel(e,r)},clearFilter:function(){this.filterValue=null},hasFocusableElements:function(){return rt(this.overlay,`:not([data-p-hidden-focusable="true"])`).length>0},isOptionMatched:function(e){return this.isValidOption(e)&&typeof this.getOptionLabel(e)==`string`&&this.getOptionLabel(e)?.toLocaleLowerCase(this.filterLocale).startsWith(this.searchValue.toLocaleLowerCase(this.filterLocale))},isValidOption:function(e){return R(e)&&!(this.isOptionDisabled(e)||this.isOptionGroup(e))},isValidSelectedOption:function(e){return this.isValidOption(e)&&this.isSelected(e)},isEquals:function(e,t){return L(e,t,this.equalityKey)},isSelected:function(e){var t=this,n=this.getOptionValue(e);return(this.d_value||[]).some(function(e){return t.isEquals(e,n)})},findFirstOptionIndex:function(){var e=this;return this.visibleOptions.findIndex(function(t){return e.isValidOption(t)})},findLastOptionIndex:function(){var e=this;return V(this.visibleOptions,function(t){return e.isValidOption(t)})},findNextOptionIndex:function(e){var t=this,n=e<this.visibleOptions.length-1?this.visibleOptions.slice(e+1).findIndex(function(e){return t.isValidOption(e)}):-1;return n>-1?n+e+1:e},findPrevOptionIndex:function(e){var t=this,n=e>0?V(this.visibleOptions.slice(0,e),function(e){return t.isValidOption(e)}):-1;return n>-1?n:e},findSelectedOptionIndex:function(){var e=this;if(this.$filled){for(var t=function(){var t=e.d_value[r],n=e.visibleOptions.findIndex(function(n){return e.isValidSelectedOption(n)&&e.isEquals(t,e.getOptionValue(n))});if(n>-1)return{v:n}},n,r=this.d_value.length-1;r>=0;r--)if(n=t())return n.v}return-1},findFirstSelectedOptionIndex:function(){var e=this;return this.$filled?this.visibleOptions.findIndex(function(t){return e.isValidSelectedOption(t)}):-1},findLastSelectedOptionIndex:function(){var e=this;return this.$filled?V(this.visibleOptions,function(t){return e.isValidSelectedOption(t)}):-1},findNextSelectedOptionIndex:function(e){var t=this,n=this.$filled&&e<this.visibleOptions.length-1?this.visibleOptions.slice(e+1).findIndex(function(e){return t.isValidSelectedOption(e)}):-1;return n>-1?n+e+1:-1},findPrevSelectedOptionIndex:function(e){var t=this,n=this.$filled&&e>0?V(this.visibleOptions.slice(0,e),function(e){return t.isValidSelectedOption(e)}):-1;return n>-1?n:-1},findNearestSelectedOptionIndex:function(e){var t=arguments.length>1&&arguments[1]!==void 0&&arguments[1],n=-1;return this.$filled&&(t?(n=this.findPrevSelectedOptionIndex(e),n=n===-1?this.findNextSelectedOptionIndex(e):n):(n=this.findNextSelectedOptionIndex(e),n=n===-1?this.findPrevSelectedOptionIndex(e):n)),n>-1?n:e},findFirstFocusedOptionIndex:function(){var e=this.findFirstSelectedOptionIndex();return e<0?this.findFirstOptionIndex():e},findLastFocusedOptionIndex:function(){var e=this.findSelectedOptionIndex();return e<0?this.findLastOptionIndex():e},searchOptions:function(e){var t=this;this.searchValue=(this.searchValue||``)+e.key;var n=-1;R(this.searchValue)&&(this.focusedOptionIndex===-1?n=this.visibleOptions.findIndex(function(e){return t.isOptionMatched(e)}):(n=this.visibleOptions.slice(this.focusedOptionIndex).findIndex(function(e){return t.isOptionMatched(e)}),n=n===-1?this.visibleOptions.slice(0,this.focusedOptionIndex).findIndex(function(e){return t.isOptionMatched(e)}):n+this.focusedOptionIndex),n===-1&&this.focusedOptionIndex===-1&&(n=this.findFirstFocusedOptionIndex()),n!==-1&&this.changeFocusedOptionIndex(e,n)),this.searchTimeout&&clearTimeout(this.searchTimeout),this.searchTimeout=setTimeout(function(){t.searchValue=``,t.searchTimeout=null},500)},changeFocusedOptionIndex:function(e,t){this.focusedOptionIndex!==t&&(this.focusedOptionIndex=t,this.scrollInView(),this.selectOnFocus&&this.onOptionSelect(e,this.visibleOptions[t]))},scrollInView:function(){var e=this,t=arguments.length>0&&arguments[0]!==void 0?arguments[0]:-1;this.$nextTick(function(){var n=t===-1?e.focusedOptionId:`${e.$id}_${t}`,r=nt(e.list,`li[id="${n}"]`);r?r.scrollIntoView&&r.scrollIntoView({block:`nearest`,inline:`nearest`}):e.virtualScrollerDisabled||e.virtualScroller&&e.virtualScroller.scrollToIndex(t===-1?e.focusedOptionIndex:t)})},autoUpdateModel:function(){if(this.autoOptionFocus&&(this.focusedOptionIndex=this.findFirstFocusedOptionIndex()),this.selectOnFocus&&this.autoOptionFocus&&!this.$filled){var e=this.getOptionValue(this.visibleOptions[this.focusedOptionIndex]);this.updateModel(null,[e])}},updateModel:function(e,t){this.writeValue(t,e),this.$emit(`change`,{originalEvent:e,value:t})},flatOptions:function(e){var t=this;return(e||[]).reduce(function(e,n,r){var i=t.getOptionGroupChildren(n);return i&&Array.isArray(i)?(e.push({optionGroup:n,group:!0,index:r}),i.forEach(function(t){return e.push(t)})):e.push(n),e},[])},overlayRef:function(e){this.overlay=e},listRef:function(e,t){this.list=e,t&&t(e)},virtualScrollerRef:function(e){this.virtualScroller=e}},computed:{visibleOptions:function(){var e=this,t=this.optionGroupLabel?this.flatOptions(this.options):this.options||[];if(this.filterValue){var n=ct.filter(t,this.searchFields,this.filterValue,this.filterMatchMode,this.filterLocale);if(this.optionGroupLabel){var r=this.options||[],i=[];return r.forEach(function(t){var r=e.getOptionGroupChildren(t).filter(function(e){return n.includes(e)});r.length>0&&i.push(li(li({},t),{},_({},typeof e.optionGroupChildren==`string`?e.optionGroupChildren:`items`,ui(r))))}),this.flatOptions(i)}return n}return t},label:function(){var e;if(this.d_value&&this.d_value.length){if(this.loading&&(!this.options||this.options.length===0))e=this.placeholder;else if(R(this.maxSelectedLabels)&&this.d_value.length>this.maxSelectedLabels)return this.getSelectedItemsLabel();else{e=``;for(var t=0;t<this.d_value.length;t++)t!==0&&(e+=`, `),e+=this.getLabelByValue(this.d_value[t])}}else e=this.placeholder;return e},chipSelectedItems:function(){return R(this.maxSelectedLabels)&&this.d_value&&this.d_value.length>this.maxSelectedLabels},allSelected:function(){var e=this;return this.selectAll===null?R(this.visibleOptions)&&this.visibleOptions.every(function(t){return e.isOptionGroup(t)||e.isOptionDisabled(t)||e.isSelected(t)}):this.selectAll},hasSelectedOption:function(){return this.$filled},equalityKey:function(){return this.optionValue?null:this.dataKey},searchFields:function(){return this.filterFields||[this.optionLabel]},maxSelectionLimitReached:function(){return this.selectionLimit&&this.d_value&&this.d_value.length===this.selectionLimit},filterResultMessageText:function(){return R(this.visibleOptions)?this.filterMessageText.replaceAll(`{0}`,this.visibleOptions.length):this.emptyFilterMessageText},filterMessageText:function(){return this.filterMessage||this.$primevue.config.locale.searchMessage||``},emptyFilterMessageText:function(){return this.emptyFilterMessage||this.$primevue.config.locale.emptySearchMessage||this.$primevue.config.locale.emptyFilterMessage||``},emptyMessageText:function(){return this.emptyMessage||this.$primevue.config.locale.emptyMessage||``},selectionMessageText:function(){return this.selectionMessage||this.$primevue.config.locale.selectionMessage||``},emptySelectionMessageText:function(){return this.emptySelectionMessage||this.$primevue.config.locale.emptySelectionMessage||``},selectedMessageText:function(){return this.$filled?this.selectionMessageText.replaceAll(`{0}`,this.d_value.length):this.emptySelectionMessageText},focusedOptionId:function(){return this.focusedOptionIndex===-1?null:`${this.$id}_${this.focusedOptionIndex}`},ariaSetSize:function(){var e=this;return this.visibleOptions.filter(function(t){return!e.isOptionGroup(t)}).length},toggleAllAriaLabel:function(){return this.$primevue.config.locale.aria?this.$primevue.config.locale.aria[this.allSelected?`selectAll`:`unselectAll`]:void 0},listAriaLabel:function(){return this.$primevue.config.locale.aria?this.$primevue.config.locale.aria.listLabel:void 0},virtualScrollerDisabled:function(){return!this.virtualScrollerOptions},hasFluid:function(){return en(this.fluid)?!!this.$pcFluid:this.fluid},isClearIconVisible:function(){return this.showClear&&this.d_value&&this.d_value.length&&this.d_value!=null&&R(this.options)&&!this.disabled&&!this.loading},containerDataP:function(){return B(_({invalid:this.$invalid,disabled:this.disabled,focus:this.focused,fluid:this.$fluid,filled:this.$variant===`filled`},this.size,this.size))},labelDataP:function(){return B(_(_(_({placeholder:this.label===this.placeholder,clearable:this.showClear,disabled:this.disabled},this.size,this.size),`has-chip`,this.display===`chip`&&this.d_value&&this.d_value.length&&(!this.maxSelectedLabels||this.d_value.length<=this.maxSelectedLabels)),`empty`,!this.placeholder&&!this.$filled))},dropdownIconDataP:function(){return B(_({},this.size,this.size))},overlayDataP:function(){return B(_({},`portal-`+this.appendTo,`portal-`+this.appendTo))}},directives:{ripple:tn},components:{InputText:W,Checkbox:H,VirtualScroller:ir,Portal:r,Chip:ii,IconField:tr,InputIcon:rr,TimesIcon:ln,SearchIcon:ar,ChevronDownIcon:or,SpinnerIcon:ut,CheckIcon:cn}};function f(e){"@babel/helpers - typeof";return f=typeof Symbol==`function`&&typeof Symbol.iterator==`symbol`?function(e){return typeof e}:function(e){return e&&typeof Symbol==`function`&&e.constructor===Symbol&&e!==Symbol.prototype?`symbol`:typeof e},f(e)}function ta(e,t,n){return(t=function(e){var t=function(e,t){if(f(e)!=`object`||!e)return e;var n=e[Symbol.toPrimitive];if(n!==void 0){var r=n.call(e,t);if(f(r)!=`object`)return r;throw TypeError(`@@toPrimitive must return a primitive value.`)}return String(e)}(e,`string`);return f(t)==`symbol`?t:t+``}(t))in e?Object.defineProperty(e,t,{value:n,enumerable:!0,configurable:!0,writable:!0}):e[t]=n,e}var na=[`data-p`],ra=[`id`,`disabled`,`placeholder`,`tabindex`,`aria-label`,`aria-labelledby`,`aria-expanded`,`aria-controls`,`aria-activedescendant`,`aria-invalid`],ia=[`data-p`],aa={key:1},oa=[`data-p`],sa=[`id`,`aria-label`],ca=[`id`],la=[`id`,`aria-label`,`aria-selected`,`aria-disabled`,`aria-setsize`,`aria-posinset`,`onClick`,`onMousemove`,`data-p-selected`,`data-p-focused`,`data-p-disabled`];ea.render=function(e,t,n,r,a,u){var Y=O(`Chip`),Z=O(`SpinnerIcon`),v=O(`Checkbox`),x=O(`InputText`),P=O(`SearchIcon`),C=O(`InputIcon`),ee=O(`IconField`),te=O(`VirtualScroller`),D=O(`Portal`),re=T(`ripple`);return Q(),z(`div`,c({ref:`container`,class:e.cx(`root`),style:e.sx(`root`),onClick:t[7]||=function(){return u.onContainerClick&&u.onContainerClick.apply(u,arguments)},"data-p":u.containerDataP},e.ptmi(`root`)),[s(`div`,c({class:`p-hidden-accessible`},e.ptm(`hiddenInputContainer`),{"data-p-hidden-accessible":!0}),[s(`input`,c({ref:`focusInput`,id:e.inputId,type:`text`,readonly:``,disabled:e.disabled,placeholder:e.placeholder,tabindex:e.disabled?-1:e.tabindex,role:`combobox`,"aria-label":e.ariaLabel,"aria-labelledby":e.ariaLabelledby,"aria-haspopup":`listbox`,"aria-expanded":a.overlayVisible,"aria-controls":a.overlayVisible?e.$id+`_list`:void 0,"aria-activedescendant":a.focused?u.focusedOptionId:void 0,"aria-invalid":e.invalid||void 0,onFocus:t[0]||=function(){return u.onFocus&&u.onFocus.apply(u,arguments)},onBlur:t[1]||=function(){return u.onBlur&&u.onBlur.apply(u,arguments)},onKeydown:t[2]||=function(){return u.onKeyDown&&u.onKeyDown.apply(u,arguments)}},e.ptm(`hiddenInput`)),null,16,ra)],16),s(`div`,c({class:e.cx(`labelContainer`)},e.ptm(`labelContainer`)),[s(`div`,c({class:e.cx(`label`),"data-p":u.labelDataP},e.ptm(`label`)),[b(e.$slots,`value`,{value:e.d_value,placeholder:e.placeholder},function(){return[e.display===`comma`?(Q(),z(N,{key:0},[o(I(u.label||`empty`),1)],64)):e.display===`chip`?(Q(),z(N,{key:1},[e.loading&&(!e.options||e.options.length===0)?(Q(),z(N,{key:0},[o(I(e.placeholder||`empty`),1)],64)):u.chipSelectedItems?(Q(),z(`span`,aa,I(u.label),1)):(Q(!0),z(N,{key:2},$(e.d_value,function(t,n){return Q(),z(`span`,c({key:`chip-${u.getLabelByValue(t)}_${n}`,class:e.cx(`chipItem`)},{ref_for:!0},e.ptm(`chipItem`)),[b(e.$slots,`chip`,{value:t,removeCallback:function(e){return u.removeOption(e,t)}},function(){return[U(Y,{class:y(e.cx(`pcChip`)),label:u.getLabelByValue(t),removeIcon:e.chipIcon||e.removeTokenIcon,removable:``,unstyled:e.unstyled,onRemove:function(e){return u.removeOption(e,t)},pt:e.ptm(`pcChip`)},{removeicon:w(function(){return[b(e.$slots,e.$slots.chipicon?`chipicon`:`removetokenicon`,{class:y(e.cx(`chipIcon`)),item:t,removeCallback:function(e){return u.removeOption(e,t)}})]}),_:2},1032,[`class`,`label`,`removeIcon`,`unstyled`,`onRemove`,`pt`])]})],16)}),128)),!e.d_value||e.d_value.length===0?(Q(),z(N,{key:3},[o(I(e.placeholder||`empty`),1)],64)):p(``,!0)],64)):p(``,!0)]})],16,ia)],16),u.isClearIconVisible?b(e.$slots,`clearicon`,{key:0,class:y(e.cx(`clearIcon`)),clearCallback:u.onClearClick},function(){return[(Q(),l(E(e.clearIcon?`i`:`TimesIcon`),c({ref:`clearIcon`,class:[e.cx(`clearIcon`),e.clearIcon],onClick:u.onClearClick},e.ptm(`clearIcon`),{"data-pc-section":`clearicon`}),null,16,[`class`,`onClick`]))]}):p(``,!0),s(`div`,c({class:e.cx(`dropdown`)},e.ptm(`dropdown`)),[e.loading?b(e.$slots,`loadingicon`,{key:0,class:y(e.cx(`loadingIcon`))},function(){return[e.loadingIcon?(Q(),z(`span`,c({key:0,class:[e.cx(`loadingIcon`),`pi-spin`,e.loadingIcon],"aria-hidden":`true`},e.ptm(`loadingIcon`)),null,16)):(Q(),l(Z,c({key:1,class:e.cx(`loadingIcon`),spin:``,"aria-hidden":`true`},e.ptm(`loadingIcon`)),null,16,[`class`]))]}):b(e.$slots,`dropdownicon`,{key:1,class:y(e.cx(`dropdownIcon`))},function(){return[(Q(),l(E(e.dropdownIcon?`span`:`ChevronDownIcon`),c({class:[e.cx(`dropdownIcon`),e.dropdownIcon],"aria-hidden":`true`,"data-p":u.dropdownIconDataP},e.ptm(`dropdownIcon`)),null,16,[`class`,`data-p`]))]})],16),U(D,{appendTo:e.appendTo},{default:w(function(){return[U(i,c({name:`p-anchored-overlay`,onEnter:u.onOverlayEnter,onAfterEnter:u.onOverlayAfterEnter,onLeave:u.onOverlayLeave,onAfterLeave:u.onOverlayAfterLeave},e.ptm(`transition`)),{default:w(function(){return[a.overlayVisible?(Q(),z(`div`,c({key:0,ref:u.overlayRef,style:[e.panelStyle,e.overlayStyle],class:[e.cx(`overlay`),e.panelClass,e.overlayClass],onClick:t[5]||=function(){return u.onOverlayClick&&u.onOverlayClick.apply(u,arguments)},onKeydown:t[6]||=function(){return u.onOverlayKeyDown&&u.onOverlayKeyDown.apply(u,arguments)},"data-p":u.overlayDataP},e.ptm(`overlay`)),[s(`span`,c({ref:`firstHiddenFocusableElementOnOverlay`,role:`presentation`,"aria-hidden":`true`,class:`p-hidden-accessible p-hidden-focusable`,tabindex:0,onFocus:t[3]||=function(){return u.onFirstHiddenFocus&&u.onFirstHiddenFocus.apply(u,arguments)}},e.ptm(`hiddenFirstFocusableEl`),{"data-p-hidden-accessible":!0,"data-p-hidden-focusable":!0}),null,16),b(e.$slots,`header`,{value:e.d_value,options:u.visibleOptions}),e.showToggleAll&&e.selectionLimit==null||e.filter?(Q(),z(`div`,c({key:0,class:e.cx(`header`)},e.ptm(`header`)),[e.showToggleAll&&e.selectionLimit==null?(Q(),l(v,{key:0,modelValue:u.allSelected,binary:!0,disabled:e.disabled,variant:e.variant,"aria-label":u.toggleAllAriaLabel,onChange:u.onToggleAll,unstyled:e.unstyled,pt:u.getHeaderCheckboxPTOptions(`pcHeaderCheckbox`),formControl:{novalidate:!0}},{icon:w(function(t){return[e.$slots.headercheckboxicon?(Q(),l(E(e.$slots.headercheckboxicon),{key:0,checked:t.checked,class:y(t.class)},null,8,[`checked`,`class`])):t.checked?(Q(),l(E(e.checkboxIcon?`span`:`CheckIcon`),c({key:1,class:[t.class,ta({},e.checkboxIcon,t.checked)]},u.getHeaderCheckboxPTOptions(`pcHeaderCheckbox.icon`)),null,16,[`class`])):p(``,!0)]}),_:1},8,[`modelValue`,`disabled`,`variant`,`aria-label`,`onChange`,`unstyled`,`pt`])):p(``,!0),e.filter?(Q(),l(ee,{key:1,class:y(e.cx(`pcFilterContainer`)),unstyled:e.unstyled,pt:e.ptm(`pcFilterContainer`)},{default:w(function(){return[U(x,{ref:`filterInput`,value:a.filterValue,onVnodeMounted:u.onFilterUpdated,onVnodeUpdated:u.onFilterUpdated,class:y(e.cx(`pcFilter`)),placeholder:e.filterPlaceholder,disabled:e.disabled,variant:e.variant,unstyled:e.unstyled,role:`searchbox`,autocomplete:`off`,"aria-owns":e.$id+`_list`,"aria-activedescendant":u.focusedOptionId,onKeydown:u.onFilterKeyDown,onBlur:u.onFilterBlur,onInput:u.onFilterChange,pt:e.ptm(`pcFilter`),formControl:{novalidate:!0}},null,8,[`value`,`onVnodeMounted`,`onVnodeUpdated`,`class`,`placeholder`,`disabled`,`variant`,`unstyled`,`aria-owns`,`aria-activedescendant`,`onKeydown`,`onBlur`,`onInput`,`pt`]),U(C,{unstyled:e.unstyled,pt:e.ptm(`pcFilterIconContainer`)},{default:w(function(){return[b(e.$slots,`filtericon`,{},function(){return[e.filterIcon?(Q(),z(`span`,c({key:0,class:e.filterIcon},e.ptm(`filterIcon`)),null,16)):(Q(),l(P,ie(c({key:1},e.ptm(`filterIcon`))),null,16))]})]}),_:3},8,[`unstyled`,`pt`])]}),_:3},8,[`class`,`unstyled`,`pt`])):p(``,!0),e.filter?(Q(),z(`span`,c({key:2,role:`status`,"aria-live":`polite`,class:`p-hidden-accessible`},e.ptm(`hiddenFilterResult`),{"data-p-hidden-accessible":!0}),I(u.filterResultMessageText),17)):p(``,!0)],16)):p(``,!0),s(`div`,c({class:e.cx(`listContainer`),style:{"max-height":u.virtualScrollerDisabled?e.scrollHeight:``}},e.ptm(`listContainer`)),[U(te,c({ref:u.virtualScrollerRef},e.virtualScrollerOptions,{items:u.visibleOptions,style:{height:e.scrollHeight},tabindex:-1,disabled:u.virtualScrollerDisabled,pt:e.ptm(`virtualScroller`)}),ne({content:w(function(t){var n=t.styleClass,r=t.contentRef,i=t.items,Y=t.getItemOptions,Z=t.contentStyle,x=t.itemSize;return[s(`ul`,c({ref:function(e){return u.listRef(e,r)},id:e.$id+`_list`,class:[e.cx(`list`),n],style:Z,role:`listbox`,"aria-multiselectable":`true`,"aria-label":u.listAriaLabel},e.ptm(`list`)),[(Q(!0),z(N,null,$(i,function(t,n){return Q(),z(N,{key:u.getOptionRenderKey(t,u.getOptionIndex(n,Y))},[u.isOptionGroup(t)?(Q(),z(`li`,c({key:0,id:e.$id+`_`+u.getOptionIndex(n,Y),style:{height:x?x+`px`:void 0},class:e.cx(`optionGroup`),role:`option`},{ref_for:!0},e.ptm(`optionGroup`)),[b(e.$slots,`optiongroup`,{option:t.optionGroup,index:u.getOptionIndex(n,Y)},function(){return[o(I(u.getOptionGroupLabel(t.optionGroup)),1)]})],16,ca)):k((Q(),z(`li`,c({key:1,id:e.$id+`_`+u.getOptionIndex(n,Y),style:{height:x?x+`px`:void 0},class:e.cx(`option`,{option:t,index:n,getItemOptions:Y}),role:`option`,"aria-label":u.getOptionLabel(t),"aria-selected":u.isSelected(t),"aria-disabled":u.isOptionDisabled(t),"aria-setsize":u.ariaSetSize,"aria-posinset":u.getAriaPosInset(u.getOptionIndex(n,Y)),onClick:function(e){return u.onOptionSelect(e,t,u.getOptionIndex(n,Y),!0)},onMousemove:function(e){return u.onOptionMouseMove(e,u.getOptionIndex(n,Y))}},{ref_for:!0},u.getCheckboxPTOptions(t,Y,n,`option`),{"data-p-selected":u.isSelected(t),"data-p-focused":a.focusedOptionIndex===u.getOptionIndex(n,Y),"data-p-disabled":u.isOptionDisabled(t)}),[U(v,{defaultValue:u.isSelected(t),binary:!0,tabindex:-1,variant:e.variant,unstyled:e.unstyled,pt:u.getCheckboxPTOptions(t,Y,n,`pcOptionCheckbox`),formControl:{novalidate:!0}},{icon:w(function(r){return[e.$slots.optioncheckboxicon||e.$slots.itemcheckboxicon?(Q(),l(E(e.$slots.optioncheckboxicon||e.$slots.itemcheckboxicon),{key:0,checked:r.checked,class:y(r.class)},null,8,[`checked`,`class`])):r.checked?(Q(),l(E(e.checkboxIcon?`span`:`CheckIcon`),c({key:1,class:[r.class,ta({},e.checkboxIcon,r.checked)]},{ref_for:!0},u.getCheckboxPTOptions(t,Y,n,`pcOptionCheckbox.icon`)),null,16,[`class`])):p(``,!0)]}),_:2},1032,[`defaultValue`,`variant`,`unstyled`,`pt`]),b(e.$slots,`option`,{option:t,selected:u.isSelected(t),index:u.getOptionIndex(n,Y)},function(){return[s(`span`,c({ref_for:!0},e.ptm(`optionLabel`)),I(u.getOptionLabel(t)),17)]})],16,la)),[[re]])],64)}),128)),a.filterValue&&(!i||i&&i.length===0)?(Q(),z(`li`,c({key:0,class:e.cx(`emptyMessage`),role:`option`},e.ptm(`emptyMessage`)),[b(e.$slots,`emptyfilter`,{},function(){return[o(I(u.emptyFilterMessageText),1)]})],16)):!e.options||e.options&&e.options.length===0?(Q(),z(`li`,c({key:1,class:e.cx(`emptyMessage`),role:`option`},e.ptm(`emptyMessage`)),[b(e.$slots,`empty`,{},function(){return[o(I(u.emptyMessageText),1)]})],16)):p(``,!0)],16,sa)]}),_:2},[e.$slots.loader?{name:`loader`,fn:w(function(t){var n=t.options;return[b(e.$slots,`loader`,{options:n})]}),key:`0`}:void 0]),1040,[`items`,`style`,`disabled`,`pt`])],16),b(e.$slots,`footer`,{value:e.d_value,options:u.visibleOptions}),!e.options||e.options&&e.options.length===0?(Q(),z(`span`,c({key:1,role:`status`,"aria-live":`polite`,class:`p-hidden-accessible`},e.ptm(`hiddenEmptyMessage`),{"data-p-hidden-accessible":!0}),I(u.emptyMessageText),17)):p(``,!0),s(`span`,c({role:`status`,"aria-live":`polite`,class:`p-hidden-accessible`},e.ptm(`hiddenSelectedMessage`),{"data-p-hidden-accessible":!0}),I(u.selectedMessageText),17),s(`span`,c({ref:`lastHiddenFocusableElementOnOverlay`,role:`presentation`,"aria-hidden":`true`,class:`p-hidden-accessible p-hidden-focusable`,tabindex:0,onFocus:t[4]||=function(){return u.onLastHiddenFocus&&u.onLastHiddenFocus.apply(u,arguments)}},e.ptm(`hiddenLastFocusableEl`),{"data-p-hidden-accessible":!0,"data-p-hidden-focusable":!0}),null,16)],16,oa)):p(``,!0)]}),_:3},16,[`onEnter`,`onAfterEnter`,`onLeave`,`onAfterLeave`])]}),_:3},8,[`appendTo`])],16,na)};var ua=n.extend({name:`popover`,style:`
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
`,classes:{root:`p-popover p-component`,content:`p-popover-content`}}),h={name:`Popover`,extends:{name:`BasePopover`,extends:sn,props:{dismissable:{type:Boolean,default:!0},appendTo:{type:[String,Object],default:`body`},baseZIndex:{type:Number,default:0},autoZIndex:{type:Boolean,default:!0},breakpoints:{type:Object,default:null},closeOnEscape:{type:Boolean,default:!0}},style:ua,provide:function(){return{$pcPopover:this,$parentInstance:this}}},inheritAttrs:!1,emits:[`show`,`hide`],data:function(){return{visible:!1}},watch:{dismissable:{immediate:!0,handler:function(e){e?this.bindOutsideClickListener():this.unbindOutsideClickListener()}}},selfClick:!1,target:null,eventTarget:null,outsideClickListener:null,scrollHandler:null,resizeListener:null,container:null,styleElement:null,overlayEventListener:null,documentKeydownListener:null,contentResizeObserver:null,beforeUnmount:function(){this.dismissable&&this.unbindOutsideClickListener(),this.scrollHandler&&=(this.scrollHandler.destroy(),null),this.destroyStyle(),this.unbindResizeListener(),this.unbindContentResizeListener(),this.target=null,this.container&&this.autoZIndex&&S.clear(this.container),this.overlayEventListener&&=(G.off(`overlay-click`,this.overlayEventListener),null),this.container=null},mounted:function(){this.breakpoints&&this.createStyle()},methods:{toggle:function(e,t){this.visible?this.hide():this.show(e,t)},show:function(e,t){this.visible=!0,this.eventTarget=e.currentTarget,this.target=t||e.currentTarget},hide:function(){this.visible=!1},onContentClick:function(){this.selfClick=!0},onEnter:function(e){var t=this;er(e,{position:`absolute`,top:`0`}),this.alignOverlay(),this.dismissable&&this.bindOutsideClickListener(),this.bindScrollListener(),this.bindResizeListener(),this.autoZIndex&&S.set(`overlay`,e,this.baseZIndex||this.$primevue.config.zIndex.overlay),this.overlayEventListener=function(e){t.container.contains(e.target)&&(t.selfClick=!0)},this.bindContentResizeListener(),this.focus(),G.on(`overlay-click`,this.overlayEventListener),this.$emit(`show`),this.closeOnEscape&&this.bindDocumentKeyDownListener()},onLeave:function(){this.unbindOutsideClickListener(),this.unbindScrollListener(),this.unbindResizeListener(),this.unbindDocumentKeyDownListener(),this.unbindContentResizeListener(),G.off(`overlay-click`,this.overlayEventListener),this.overlayEventListener=null,this.$emit(`hide`)},onAfterLeave:function(e){this.autoZIndex&&S.clear(e)},alignOverlay:function(){dt(this.container,this.target,!1);var e=at(this.container),t=at(this.target),n=0;e.left<t.left&&(n=t.left-e.left),this.container.style.setProperty(dn(`popover.arrow.left`).name,`${n}px`),e.top<t.top&&(this.container.setAttribute(`data-p-popover-flipped`,`true`),!this.isUnstyled&&rn(this.container,`p-popover-flipped`))},onContentKeydown:function(e){e.code===`Escape`&&this.closeOnEscape&&(this.hide(),F(this.target))},onButtonKeydown:function(e){switch(e.code){case`ArrowDown`:case`ArrowUp`:case`ArrowLeft`:case`ArrowRight`:e.preventDefault()}},focus:function(){var e=this.container.querySelector(`[autofocus]`);e&&e.focus()},onKeyDown:function(e){e.code===`Escape`&&this.closeOnEscape&&(this.visible=!1)},bindDocumentKeyDownListener:function(){this.documentKeydownListener||(this.documentKeydownListener=this.onKeyDown.bind(this),window.document.addEventListener(`keydown`,this.documentKeydownListener))},unbindDocumentKeyDownListener:function(){this.documentKeydownListener&&=(window.document.removeEventListener(`keydown`,this.documentKeydownListener),null)},bindOutsideClickListener:function(){var e=this;!this.outsideClickListener&&ue()&&(this.outsideClickListener=function(t){e.visible&&!e.selfClick&&!e.isTargetClicked(t)&&(e.visible=!1),e.selfClick=!1},document.addEventListener(`click`,this.outsideClickListener))},unbindOutsideClickListener:function(){this.outsideClickListener&&(document.removeEventListener(`click`,this.outsideClickListener),this.outsideClickListener=null,this.selfClick=!1)},bindScrollListener:function(){var e=this;this.scrollHandler||=new nr(this.target,function(){e.visible&&=!1}),this.scrollHandler.bindScrollListener()},unbindScrollListener:function(){this.scrollHandler&&this.scrollHandler.unbindScrollListener()},bindResizeListener:function(){var e=this;this.resizeListener||(this.resizeListener=function(){e.visible&&!un()&&(e.visible=!1)},window.addEventListener(`resize`,this.resizeListener))},unbindResizeListener:function(){this.resizeListener&&=(window.removeEventListener(`resize`,this.resizeListener),null)},bindContentResizeListener:function(){var e=this;this.contentResizeObserver||(this.contentResizeObserver=new ResizeObserver(function(){e.visible&&e.alignOverlay()}),this.contentResizeObserver.observe(this.container))},unbindContentResizeListener:function(){this.contentResizeObserver&&=(this.contentResizeObserver.disconnect(),null)},isTargetClicked:function(e){return this.eventTarget&&(this.eventTarget===e.target||this.eventTarget.contains(e.target))},containerRef:function(e){this.container=e},createStyle:function(){if(!this.styleElement&&!this.isUnstyled){var e;this.styleElement=document.createElement(`style`),this.styleElement.type=`text/css`,it(this.styleElement,`nonce`,(e=this.$primevue)==null||(e=e.config)==null||(e=e.csp)==null?void 0:e.nonce),document.head.appendChild(this.styleElement);var t=``;for(var n in this.breakpoints)t+=`
                        @media screen and (max-width: ${n}) {
                            .p-popover[${this.$attrSelector}] {
                                width: ${this.breakpoints[n]} !important;
                            }
                        }
                    `;this.styleElement.innerHTML=t}},destroyStyle:function(){this.styleElement&&=(document.head.removeChild(this.styleElement),null)},onOverlayClick:function(e){G.emit(`overlay-click`,{originalEvent:e,target:this.target})}},directives:{focustrap:an,ripple:tn},components:{Portal:r}},da=[`aria-modal`];h.render=function(e,t,n,r,a,o){var s=O(`Portal`),u=T(`focustrap`);return Q(),l(s,{appendTo:e.appendTo},{default:w(function(){return[U(i,c({name:`p-anchored-overlay`,onEnter:o.onEnter,onLeave:o.onLeave,onAfterLeave:o.onAfterLeave},e.ptm(`transition`)),{default:w(function(){return[a.visible?k((Q(),z(`div`,c({key:0,ref:o.containerRef,role:`dialog`,"aria-modal":a.visible,onClick:t[3]||=function(){return o.onOverlayClick&&o.onOverlayClick.apply(o,arguments)},class:e.cx(`root`)},e.ptmi(`root`)),[e.$slots.container?b(e.$slots,`container`,{key:0,closeCallback:o.hide,keydownCallback:function(e){return o.onButtonKeydown(e)}}):(Q(),z(`div`,c({key:1,class:e.cx(`content`),onClick:t[0]||=function(){return o.onContentClick&&o.onContentClick.apply(o,arguments)},onMousedown:t[1]||=function(){return o.onContentClick&&o.onContentClick.apply(o,arguments)},onKeydown:t[2]||=function(){return o.onContentKeydown&&o.onContentKeydown.apply(o,arguments)}},e.ptm(`content`)),[b(e.$slots,`default`)],16))],16,da)),[[u]]):p(``,!0)]}),_:3},16,[`onEnter`,`onLeave`,`onAfterLeave`])]}),_:3},8,[`appendTo`])};function eo(e,t){return{list:()=>C.get(`/${e}/list`).then(t=>t[e]??[]),create:n=>C.post(`/${e}`,{[t]:{name:n}}),update:(n,r)=>C.put(`/${e}/${n}`,{[t]:{name:r}}),remove:t=>C.delete(`/${e}/${t}`)}}var to=eo(`sizes`,`size`),no=eo(`colors`,`color`),ro={class:`w-64`,"data-testid":`item-editor`},io={key:0,class:`max-h-60 overflow-y-auto`},ao=[`onClick`],oo={key:1,class:`text-center font-bold`},so=e({__name:`ItemEditor`,props:{api:{},items:{},deleteMessage:{}},emits:[`changed`],setup(e,{emit:t}){let n=e,r=t,{t:i}=st(),a=m(),{run:o}=dr(),s=x(``),c=x(),p=x(``),Z=x();async function v(){let e=s.value.trim();e&&await o(()=>n.api.create(e))&&(s.value=``,r(`changed`))}async function y(e){c.value=e.id,p.value=e.name,await Y(),Z.value?.[0]?.$el.focus()}async function b(e){let t=p.value.trim();if(c.value=void 0,!t)return C(e);t!==e.name&&await o(()=>n.api.update(e.id,t))&&r(`changed`)}let C=e=>a(n.deleteMessage,async()=>{await o(()=>n.api.remove(e.id))&&r(`changed`)});return(t,n)=>(Q(),z(`div`,ro,[U(A(W),{modelValue:s.value,"onUpdate:modelValue":n[0]||=e=>s.value=e,class:`mb-2 w-full`,placeholder:A(i)(`ENTER`),"data-testid":`item-new`,onKeydown:P(u(v,[`prevent`]),[`enter`])},null,8,[`modelValue`,`placeholder`,`onKeydown`]),e.items.length?(Q(),z(`ul`,io,[(Q(!0),z(N,null,$(e.items,e=>(Q(),z(`li`,{key:e.id,class:`border-t border-border py-1`},[c.value===e.id?(Q(),l(A(W),{key:0,ref_for:!0,ref_key:`editInput`,ref:Z,modelValue:p.value,"onUpdate:modelValue":n[1]||=e=>p.value=e,class:`w-full`,placeholder:A(i)(`ENTER`),"data-testid":`item-edit`,onKeydown:[P(u(t=>b(e),[`prevent`]),[`enter`]),n[2]||=P(e=>c.value=void 0,[`esc`])]},null,8,[`modelValue`,`placeholder`,`onKeydown`])):(Q(),z(`button`,{key:1,type:`button`,class:`w-full cursor-pointer text-left`,"data-testid":`item-name`,onClick:t=>y(e)},I(e.name),9,ao))]))),128))])):(Q(),z(`p`,oo,I(A(i)(`NO_RECORDS_FOUND`)),1))]))}}),co={class:`flex gap-2`},lo={class:`flex gap-2`},uo={class:`flex gap-2`},es={class:`mt-4 flex flex-wrap gap-4`,"data-testid":`product-images`},ts={class:`mb-1 flex cursor-pointer items-center justify-center gap-1 text-sm`},ns=[`checked`,`aria-label`,`onChange`],rs=[`onClick`],is=[`src`],as=e({__name:`ProductEditor`,props:t({collectionSlug:{},product:{},startTab:{}},{visible:{type:Boolean,required:!0},visibleModifiers:{}}),emits:t([`closed`],[`update:visible`]),setup(e,{emit:t}){let n=e,r=te(e,`visible`),i=t,c=re[0],{t:u}=st(),p=lr(),Y=m(),{busy:Z,run:v}=dr(),y=x(),b=x(`basic`),P=x([]),C=x([]),T=ee({name:``,description:``,details_text:``,seo_title:``,seo_description:``,published:!1,is_top:!1,size_ids:[],color_ids:[],price:null,currency:c}),ne=x(),E=x();async function O(){P.value=await v(()=>to.list())??[]}async function k(){C.value=await v(()=>no.list())??[]}D(r,e=>e&&function(){let e=n.product;y.value=e,b.value=n.startTab??`basic`,T.name=e?.name??``,T.description=e?.description??``,T.details_text=e?.details_text??``,T.seo_title=e?.seo_title??``,T.seo_description=e?.seo_description??``,T.published=!!e?.published,T.is_top=!!e?.is_top,T.size_ids=[...e?.size_ids??[]],T.color_ids=[...e?.color_ids??[]],T.price=e?.price??null,T.currency=e?.currency??c,O(),k()}(),{immediate:!0});let ie=a(()=>!!y.value),ae=a(()=>T.name.trim()!==``),M=()=>({...T,currency:T.price?T.currency:null}),ce=a(()=>y.value?.images??[]);async function le(){let e=y.value;if(e){if(!await v(()=>J.update(n.collectionSlug,e.slug,M())))return;p.updated(`PRODUCT`),r.value=!1}else{let e=await v(()=>J.create(n.collectionSlug,M()));if(!e)return;y.value=e,p.created(`PRODUCT`),b.value=`images`}}async function d(e){let t=y.value;if(!t||e.is_cover)return;let r=await v(()=>g.makeCover(n.collectionSlug,t.slug,e.id));r&&(y.value=r,p.imageMadeCover())}async function ue(e){let t=y.value;if(!t)return;let r=await v(()=>g.upload(n.collectionSlug,t.slug,e));r&&(y.value={...t,images:r.images},p.imageUploaded(),r.images.length===1&&r.images[0]&&await d(r.images[0]))}return(e,t)=>(Q(),l(se,{visible:r.value,"onUpdate:visible":t[13]||=e=>r.value=e,tab:b.value,"onUpdate:tab":t[14]||=e=>b.value=e,title:`PRODUCT`,"is-edit":ie.value,saving:A(Z),"can-save":ae.value,"image-tab":``,onSave:le,onClose:t[15]||=e=>i(`closed`)},{basic:w(()=>[U(K,{label:A(u)(`NAME`),for:`product-name`,required:``},{default:w(()=>[U(A(W),{id:`product-name`,modelValue:T.name,"onUpdate:modelValue":t[0]||=e=>T.name=e,class:`w-full`,placeholder:A(u)(`ENTER_PRODUCT_NAME`),autofocus:``},null,8,[`modelValue`,`placeholder`])]),_:1},8,[`label`]),U(K,{label:A(u)(`DESCRIPTION`),for:`product-description`},{default:w(()=>[U(A(ur),{id:`product-description`,modelValue:T.description,"onUpdate:modelValue":t[1]||=e=>T.description=e,rows:`4`,class:`w-full`,placeholder:A(u)(`ENTER_DESCRIPTION`)},null,8,[`modelValue`,`placeholder`])]),_:1},8,[`label`]),U(K,{label:A(u)(`DETAILS_FABRIC`),for:`product-details-text`},{default:w(()=>[U(A(ur),{id:`product-details-text`,modelValue:T.details_text,"onUpdate:modelValue":t[2]||=e=>T.details_text=e,rows:`3`,class:`w-full`,placeholder:A(u)(`ENTER_DETAILS_TEXT`)},null,8,[`modelValue`,`placeholder`])]),_:1},8,[`label`]),U(K,{label:A(u)(`SEO_TITLE`),for:`product-seo-title`},{default:w(()=>[U(A(W),{id:`product-seo-title`,modelValue:T.seo_title,"onUpdate:modelValue":t[3]||=e=>T.seo_title=e,class:`w-full`,placeholder:A(u)(`ENTER_SEO_TITLE`)},null,8,[`modelValue`,`placeholder`])]),_:1},8,[`label`]),U(K,{label:A(u)(`SEO_DESCRIPTION`),for:`product-seo-description`},{default:w(()=>[U(A(ur),{id:`product-seo-description`,modelValue:T.seo_description,"onUpdate:modelValue":t[4]||=e=>T.seo_description=e,rows:`3`,class:`w-full`,placeholder:A(u)(`ENTER_SEO_DESCRIPTION`)},null,8,[`modelValue`,`placeholder`])]),_:1},8,[`label`]),U(K,{label:A(u)(`SIZE`),for:`product-sizes`},{default:w(()=>[s(`div`,co,[U(A(ea),{modelValue:T.size_ids,"onUpdate:modelValue":t[5]||=e=>T.size_ids=e,"input-id":`product-sizes`,options:P.value,"option-label":`name`,"option-value":`id`,placeholder:A(u)(`CHOOSE`),display:`chip`,class:`min-w-0 flex-1`},null,8,[`modelValue`,`options`,`placeholder`]),U(A(lt),{label:A(u)(`ADD_SIZE`),severity:`secondary`,outlined:``,"data-testid":`add-size`,onClick:t[6]||=e=>ne.value?.toggle(e)},null,8,[`label`])]),U(A(h),{ref_key:`sizePopover`,ref:ne},{default:w(()=>[U(so,{api:A(to),items:P.value,"delete-message":`DELETE_SIZE_MESSAGE`,onChanged:O},null,8,[`api`,`items`])]),_:1},512)]),_:1},8,[`label`]),U(K,{label:A(u)(`COLOR`),for:`product-colors`},{default:w(()=>[s(`div`,lo,[U(A(ea),{modelValue:T.color_ids,"onUpdate:modelValue":t[7]||=e=>T.color_ids=e,"input-id":`product-colors`,options:C.value,"option-label":`name`,"option-value":`id`,placeholder:A(u)(`CHOOSE`),display:`chip`,class:`min-w-0 flex-1`},null,8,[`modelValue`,`options`,`placeholder`]),U(A(lt),{label:A(u)(`ADD_COLOR`),severity:`secondary`,outlined:``,"data-testid":`add-color`,onClick:t[8]||=e=>E.value?.toggle(e)},null,8,[`label`])]),U(A(h),{ref_key:`colorPopover`,ref:E},{default:w(()=>[U(so,{api:A(no),items:C.value,"delete-message":`DELETE_COLOR_MESSAGE`,onChanged:k},null,8,[`api`,`items`])]),_:1},512)]),_:1},8,[`label`]),U(K,{label:A(u)(`PRICE`),for:`product-price`},{default:w(()=>[s(`div`,uo,[U(A(oe),{modelValue:T.price,"onUpdate:modelValue":t[9]||=e=>T.price=e,"input-id":`product-price`,min:1,"max-fraction-digits":0,"use-grouping":``,class:`min-w-0 flex-1`,"input-class":`w-full`},null,8,[`modelValue`]),U(A(sr),{modelValue:T.currency,"onUpdate:modelValue":t[10]||=e=>T.currency=e,"input-id":`product-currency`,options:[...A(re)],"aria-label":A(u)(`CURRENCY`),disabled:!T.price,class:`w-28`},null,8,[`modelValue`,`options`,`aria-label`,`disabled`])])]),_:1},8,[`label`]),U(K,{label:A(u)(`PUBLISHED`),for:`product-published`},{default:w(()=>[U(A(H),{modelValue:T.published,"onUpdate:modelValue":t[11]||=e=>T.published=e,"input-id":`product-published`,binary:``},null,8,[`modelValue`])]),_:1},8,[`label`]),U(K,{label:A(u)(`TOP_PRODUCT`),for:`product-top`},{default:w(()=>[U(A(H),{modelValue:T.is_top,"onUpdate:modelValue":t[12]||=e=>T.is_top=e,"input-id":`product-top`,binary:``},null,8,[`modelValue`])]),_:1},8,[`label`])]),images:w(()=>[U(ei,{uploading:A(Z),onUpload:ue},null,8,[`uploading`]),s(`div`,es,[(Q(!0),z(N,null,$(ce.value,e=>(Q(),z(`div`,{key:e.id,class:`w-40 text-center`,"data-testid":`product-image`},[s(`label`,ts,[s(`input`,{type:`radio`,name:`cover`,checked:!!e.is_cover,"aria-label":e.is_cover?A(u)(`COVER`):A(u)(`MAKE_COVER`),"data-testid":`image-cover`,onChange:t=>d(e)},null,40,ns),o(` `+I(e.is_cover?A(u)(`COVER`):A(u)(`MAKE_COVER`)),1)]),s(`button`,{type:`button`,class:`mb-1 block w-full cursor-pointer border border-border p-1`,onClick:t=>d(e)},[s(`img`,{src:e.url,alt:``,class:`mx-auto max-h-40 max-w-full`},null,8,is)],8,rs),U(A(lt),{label:A(u)(`DELETE`),severity:`danger`,size:`small`,"data-testid":`image-delete`,onClick:t=>(e=>Y(`DELETE_IMAGE_MESSAGE`,async()=>{let t=y.value;if(!t)return;let r=await v(()=>g.remove(n.collectionSlug,t.slug,e.id));r&&(y.value=r,p.imageDeleted())}))(e)},null,8,[`label`,`onClick`])]))),128))])]),_:1},8,[`visible`,`tab`,`is-edit`,`saving`,`can-save`]))}}),os=e({__name:`CollectionProductsView`,setup(e){let t=[{field:`cover_image`,header:`COVER`,kind:`image`,width:`120px`},{field:`name`,header:`NAME`,sortable:!0},{field:`description`,header:`DESCRIPTION`,sortable:!0},{field:`price`,header:`PRICE`,kind:`price`,sortable:!0,width:`140px`},{field:`updated_at`,header:`EDIT_DATE`,kind:`date`,sortable:!0,width:`200px`}],n=v(),r=lr(),i=m(),{run:o}=dr(),s=a(()=>String(n.params.collectionId)),c=le({basePath:()=>`/collection/${encodeURIComponent(s.value)}/products`,sortFields:[`name`,`description`,`price`,`published`,`updated_at`]}),l=ti(async()=>{let e=await ae.get(s.value);return{parentName:e.name,items:e.products??[]}},c,`name`);Z(()=>o(l.reload)),D(s,()=>o(l.reload));let u=x(!1),p=x(),$=x(`basic`);async function Y(e,t){let n=e?await o(()=>J.get(s.value,e.slug)):void 0;(!e||n)&&(p.value=n,$.value=t,u.value=!0)}let y=e=>i(`DELETE_PRODUCT_MESSAGE`,async()=>{await o(()=>J.remove(s.value,e.slug))&&(r.deleted(`PRODUCT`),await o(l.reload))});async function b(e,t){await o(()=>J.update(s.value,e.slug,{name:e.name,description:e.description??void 0,is_top:e.is_top,size_ids:e.size_ids,color_ids:e.color_ids,published:t}))&&(e.published=t,r.published(`PRODUCT`,t))}return(e,n)=>(Q(),z(N,null,[U(d,{title:`PRODUCTS`,"parent-kind":`COLLECTION`,"parent-name":A(l).parentName.value},null,8,[`parent-name`]),U(ce,{"search-input":A(c).searchInput.value,"onUpdate:searchInput":n[2]||=e=>A(c).searchInput.value=e,"search-placeholder":`SEARCH_BY_NAME`,"add-label":`ADD_PRODUCT`,onSearch:A(c).search,onClear:A(c).clearSearch,onAdd:n[3]||=e=>Y(void 0,`basic`)},{default:w(()=>[U(M,{columns:t,rows:A(l).rows.value,"total-count":A(l).totalCount.value,"sort-by":A(c).sortBy.value,"sort-direction":A(c).sortDirection.value,loading:A(l).loading.value,"toggle-published":b,published:``,upload:``,onSort:A(c).sort,onEdit:n[0]||=e=>Y(e,`basic`),onUpload:n[1]||=e=>Y(e,`images`),onDelete:y},null,8,[`rows`,`total-count`,`sort-by`,`sort-direction`,`loading`,`onSort`])]),_:1},8,[`search-input`,`onSearch`,`onClear`]),U(as,{visible:u.value,"onUpdate:visible":n[4]||=e=>u.value=e,"collection-slug":s.value,product:p.value,"start-tab":$.value,onClosed:n[5]||=e=>A(o)(A(l).reload)},null,8,[`visible`,`collection-slug`,`product`,`start-tab`])],64))}});export{os as default};
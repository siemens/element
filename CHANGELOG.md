# [51.13.0](https://github.com/siemens/element/compare/v51.12.0...v51.13.0) (2026-12-30)

### Features

* **voice-input:** reuse an existing microphone stream for the live waveform ([1ea3c8d](https://github.com/siemens/element/commit/1ea3c8de99f25e6d9f58e2037fed1fb944f4240d))

### Bug Fixes

* **voice-input:** keep the microphone waveform flat without measured audio ([6a9e151](https://github.com/siemens/element/commit/6a9e15151bd103de298dc6e63ea6c4b106b5d5dc)), closes [#3553](https://github.com/siemens/element/issues/3553)

# [51.12.0](https://github.com/siemens/element/compare/v51.11.1...v51.12.0) (2026-12-23)

### Features

* **voice-input:** add optional voice waveform and microphone level directive ([5a06292](https://github.com/siemens/element/commit/5a062923acba90c95c4aeee5c67cb74733282e37))
* **voice-input:** add voice input component, directive, and chat end slot ([752799f](https://github.com/siemens/element/commit/752799fbe7267918730139c1a70594dddb61a2ef))

### Bug Fixes

* **a11y:** respect reduced-motion in side-panel and status-toggle ([a97ffa1](https://github.com/siemens/element/commit/a97ffa1518336ad870fd49cb557c63c8f29b51b1))
* **markdown:** vertically center the callout header content ([65d916f](https://github.com/siemens/element/commit/65d916f4f6e66f959faeececef4c7270a7a798fe)), closes [#3533](https://github.com/siemens/element/issues/3533)

## [51.11.1](https://github.com/siemens/element/compare/v51.11.0...v51.11.1) (2026-12-18)

### Bug Fixes

* **tooltip:** prevent sticky and stale-hover tooltips ([a4ba4c8](https://github.com/siemens/element/commit/a4ba4c8969905b2693c36353cc2e9e2f00ef3970))

# [51.11.0](https://github.com/siemens/element/compare/v51.10.0...v51.11.0) (2026-12-17)

### Features

* **badge:** add primary and secondary types ([ab57a3a](https://github.com/siemens/element/commit/ab57a3a307f60e4d1682900b9e84c8cc52c3b6e1))
* **badges:** add small badge variant ([b854d6a](https://github.com/siemens/element/commit/b854d6aea723a30e50f8ee012d26ad01a888bacb))
* **badges:** expose small badge size on component ([0068b47](https://github.com/siemens/element/commit/0068b4732e9c6c13da060862d96524c66e19e986))
* **inline-notification:** align layout and typography with the updated design ([6ba509f](https://github.com/siemens/element/commit/6ba509fecd267d5f528513a3c08489201022282e))
* **toolbar:** add toolbar styles ([88d9c89](https://github.com/siemens/element/commit/88d9c898ac9090e42d878dafdf7923f1cad287a2)), closes [#3262](https://github.com/siemens/element/issues/3262)
* **typography:** generate typography utility classes from design tokens ([8064100](https://github.com/siemens/element/commit/806410091c68539597152b0446364a63294af258))
* **typography:** mark typography utility classes as !important ([029b6e3](https://github.com/siemens/element/commit/029b6e33edec4e9f50353bdce9879011e5c0a3dd))

### Bug Fixes

* **badges:** use standard icon sizing classes ([e8602dc](https://github.com/siemens/element/commit/e8602dcc9d937711c9d659317576579ce5abb671))
* **breadcrumb-router:** update breadcrumb when the URL has a fragment ([d36566e](https://github.com/siemens/element/commit/d36566e42f7191ba90e7bdd92cf78f48fc70e789))
* **chat-messages:** align attachment list styling and layout with design tokens ([a8bac68](https://github.com/siemens/element/commit/a8bac68b4d8a588c453c8a862e5b63ee68fbaa4b))
* **dropdown:** align header layout and typography ([7d9cd80](https://github.com/siemens/element/commit/7d9cd8081a7d41fbcdd849809c449217769f31a3))
* **live-preview:** resolve standalone preview URLs from document location ([68cd926](https://github.com/siemens/element/commit/68cd9265278f7a60d90b33db473debf735967865)), closes [#3303](https://github.com/siemens/element/issues/3303)
* **navbar-vertical:** show tooltips for truncated labels ([21127b3](https://github.com/siemens/element/commit/21127b339fb81783552c5f0bc195a59f590e6ee1)), closes [#3407](https://github.com/siemens/element/issues/3407)
* **navbar-vertical:** use body-sbold and body typography tokens ([84f159b](https://github.com/siemens/element/commit/84f159b3005a3575645a40ed684ffa72e7086467))
* **phone-number:** handle overlong numbers with shared country codes ([ee245a5](https://github.com/siemens/element/commit/ee245a52c78613a78aeb55c3cce09598c2af09d2))
* **theme:** use correct typography token for code ([32d75cd](https://github.com/siemens/element/commit/32d75cd18853855df9549ff81373c9621e2cf094))
* **tree-view:** allow horizontal scrolling for overflowing items ([36649dd](https://github.com/siemens/element/commit/36649ddd766e2bcc072c10087d3465c08c1598b7))
* **tree-view:** allow scrolling a virtualized tree right after rendering ([fd9c0da](https://github.com/siemens/element/commit/fd9c0da80cef6d818667a038f1803dccee620eec))
* **tree-view:** use si-body-sbold for selected tree item label ([a2f897b](https://github.com/siemens/element/commit/a2f897be4c376c49500bcc65610f47d1c585e1ab)), closes [#3461](https://github.com/siemens/element/issues/3461)
* **typeahead:** emit original option when processing is disabled ([25861a3](https://github.com/siemens/element/commit/25861a3b9bbb09cca1f0c35afad5f5fffc54bafe))

### Performance Improvements

* **markdown:** allow overriding types w/o duplicated templates ([708037c](https://github.com/siemens/element/commit/708037c166b0ed8568037f8ec6d4951db873a637))

### NOTES

* **typography:** All `.si-*` font utility classes now declare their properties with `!important`.

# [51.10.0](https://github.com/siemens/element/compare/v51.9.1...v51.10.0) (2026-12-10)

### Features

* **markdown:** add tooltips to code and table actions ([9cc913f](https://github.com/siemens/element/commit/9cc913ff514527ba784b1657ea432bca337f98ec))

### Bug Fixes

* **chat-messages:** reliably keep chat container scrolled to the bottom ([a50265e](https://github.com/siemens/element/commit/a50265ec6c931bb0683de86d2886028c7deaca49))
* **number-input:** support step buttons when step is any ([1e1991c](https://github.com/siemens/element/commit/1e1991cf49e662eb62299f10b89a5a43ea9ecf7b))
* **split:** preserve fractional sizes when parts are constrained by minSize ([47f70ec](https://github.com/siemens/element/commit/47f70ec2efcabb444e41e43c452f4290fd2156b0))

# [51.9.1](https://github.com/siemens/element/compare/v51.8.0...v51.9.1) (2026-12-09)

### Features

* **application-header:** support wrapped launchpad labels ([41e2cbf](https://github.com/siemens/element/commit/41e2cbfdbcff38dd904249deb08c8dabf86d7512))
* **chat-messages:** allow hiding the AI chat welcome screen ([7a2164c](https://github.com/siemens/element/commit/7a2164c971dc65670fb585cec6c1e85757754e01)), closes [#1210](https://github.com/siemens/element/issues/1210)
* **chat-messages:** show tooltips for chat message actions ([218e8ca](https://github.com/siemens/element/commit/218e8cadb6f636c713f60b367945e7065faa3303))
* **dashboards/widget-catalog:** support widget instance limits and badges ([345a20d](https://github.com/siemens/element/commit/345a20dcbb2cd40f47c0d2daef056356b3e56cee))
* **dashboards:** add subHeading to widgets and enforce card input bindings ([282aeb6](https://github.com/siemens/element/commit/282aeb65587a3b5f21f6860fb9d807d0a81a1244))
* **filtered-search:** add dedicated submit and clear button events ([b0e6c37](https://github.com/siemens/element/commit/b0e6c371962a01077c989c8d0ea86fe100b37a9e))
* **flexible-dashboard:** add dashboard-level inline notification slot ([9dff7c9](https://github.com/siemens/element/commit/9dff7c9c7c1ff0b43426477306bcb562a2b36d75))
* **utilities:** align text wrapping utilities with Bootstrap 6 ([2822ff7](https://github.com/siemens/element/commit/2822ff75f4bd4007d3122ac1f6be82b3a9cc0e9f))

### Bug Fixes

* **accordion:** prevent page scroll when toggling a panel with space ([50a151d](https://github.com/siemens/element/commit/50a151d779652d344abce9cdee4e301fcf1a8b14))
* **action-modal:** use SVG cancel icon in confirmation dialog ([9b3b8ef](https://github.com/siemens/element/commit/9b3b8ef4248e4168866aca44752eddac61bd3932))
* **charts/gauge:** update colors on theme switch ([8885bcb](https://github.com/siemens/element/commit/8885bcb7e326f0ca6f0462510620c529766a3ec8))
* **chat-messages:** keep keyboard focus visible ([4ee030c](https://github.com/siemens/element/commit/4ee030c51011d6022b2c411711797c6957df0f54))
* **dashboard:** render SVG icon in timeline widget menu button ([0b9ab33](https://github.com/siemens/element/commit/0b9ab33306d135e7e1a1c8797a0682cd130eda5c))
* **file-uploader:** emit valid files once when dropping a directory ([d8b6c38](https://github.com/siemens/element/commit/d8b6c38fe3aba5421c86e22a5bdd104120607fb1))
* **header-dropdown:** unsubscribe from trigger openChange on destroy ([df5d7af](https://github.com/siemens/element/commit/df5d7afa7fcae553c288f3d195aa2b39fa446334))
* **maps:** exclude GeoJSON features from cluster selection ([ec0c20b](https://github.com/siemens/element/commit/ec0c20b32338fa82999f6ecf567a5e8dfe1371d3)), closes [#3356](https://github.com/siemens/element/issues/3356)
* **maps:** update cluster chart border color on theme change ([0b5db96](https://github.com/siemens/element/commit/0b5db96b7155cf62b677a646142f47860236b5ed))
* **navbar-vertical:** dispose group overlay and flyout resources on destroy ([e9c0900](https://github.com/siemens/element/commit/e9c0900479fdae92dbc2b8da899352b99dcab170))
* **number-input:** keep step buttons enabled until the limit is reached ([f51f8d5](https://github.com/siemens/element/commit/f51f8d563d893745897f3fcd03c1398668ae1b38))
* **pagination:** keep prev next navigation within page range ([a16e8a0](https://github.com/siemens/element/commit/a16e8a0306297f50cf938f16b1316f16803d90fc))
* **password-strength:** detect all ascii punctuation as special characters ([44c4dfc](https://github.com/siemens/element/commit/44c4dfc19150f05a7844d0d043d10433a6c31f2f))
* **search-bar:** cancel pending debounced input on clear ([22f812e](https://github.com/siemens/element/commit/22f812e104871ba02b22b12fd01b88e72389fbfa))
* **status-bar:** expose clickable items as buttons and support space ([1524f83](https://github.com/siemens/element/commit/1524f831dcec33d4db5718769a2dbc8f5d0f1489))
* **status-bar:** prevent error when leaving responsive mode ([3e97f14](https://github.com/siemens/element/commit/3e97f147917bd8dd241dd2bd3dd6e1ef84e24f1d))
* **status-toggle:** ignore touch drag when disabled via form control ([3ad4758](https://github.com/siemens/element/commit/3ad4758205b86070f5664c5dd2a5ccb958369dbf))
* **status-toggle:** support space to select an item ([977a28f](https://github.com/siemens/element/commit/977a28f9f573f1407fe916e4f983fa688b3da921))
* **tabs:** support space home and end keys ([c1672ee](https://github.com/siemens/element/commit/c1672eeefc20a3d6b3d10418191ca9b64154e5c5))
* **theme:** scale input heights with the root font size ([51693d8](https://github.com/siemens/element/commit/51693d82062063e441d1855196f683b1a2c728cd))
* **threshold:** avoid floating point errors in step validation ([70f5197](https://github.com/siemens/element/commit/70f519746d12d4f526ce83260c325e5989382c49))
* **timepicker:** switch meridian when stepping hours across noon/midnight ([7c30b71](https://github.com/siemens/element/commit/7c30b71ff0fc07d864d96c06b3682a5e5373c03b))
* **tooltip:** close tooltip when trigger scrolls out of cdkScrollable ([441b6ae](https://github.com/siemens/element/commit/441b6ae74e9469826ed325d5c0e62a80d96a1eec))
* **tree-view:** support space to select a tree item ([d81572a](https://github.com/siemens/element/commit/d81572ac8cc262c4fe8fa2252f044980f1089687))

### NOTES

* **slider:** `SiSliderComponent` now delegates value sanitization and stepping to the
    native `<input type="range">`, which changes a few edge-case behaviors:

    - Off-step programmatic values are visually snapped to the nearest valid step
      (`min + k * step`) instead of rendering between steps until interaction.
    - Steps are anchored to `min` (`min + k * step`) rather than multiples of `0`
      (including `+/-` buttons), and the maximum reachable slider position is capped
      at the highest `min + k * step <= max`.
    - `pointerdown`, `mousedown`, and `touchstart` events now bubble out of
      `<si-slider>` instead of being stopped on the host element.

* **chat-messages:** The experimental AI chat now shows the welcome screen for omitted or undefined messages, just as it does for an empty array. Set hideWelcomeScreen to true to opt out.

# [51.8.0](https://github.com/siemens/element/compare/v51.7.0...v51.8.0) (2026-11-19)


### Features

* **card:** support anchor elements for action cards ([3aad6c4](https://github.com/siemens/element/commit/3aad6c4c5a1d0259e9ddc31bf46bc97c037bba55))


### Bug Fixes

* **chat-messages:** handle external drafts and input guards ([75dc4f2](https://github.com/siemens/element/commit/75dc4f22a46c631554b252bf078ed566f6820d71))
* **tree-view:** allow right-click context menu on non-selectable items ([fa4c066](https://github.com/siemens/element/commit/fa4c06693ce6df012963313197fd56e284b6438f))

# [51.7.0](https://github.com/siemens/element/compare/v51.6.0...v51.7.0) (2026-11-18)




### Features

* **chat-messages:** add si-ai-chat higher level component ([7aed64a](https://github.com/siemens/element/commit/7aed64af445c39490d0f39c598b6e3b4e1d5728a))
* **color-picker:** improve keyboard and screen reader support ([5ba53c0](https://github.com/siemens/element/commit/5ba53c08719abe892de772025f111318e10ae2b6)), closes [#2567](https://github.com/siemens/element/issues/2567) [#1070](https://github.com/siemens/element/issues/1070)
* **empty-state:** add optional icon and responsive layout with text truncation ([e84cff8](https://github.com/siemens/element/commit/e84cff8e03d43cc06727744489c12c391c503775)), closes [#1479](https://github.com/siemens/element/issues/1479)
* **formly:** support ngx-formly v11 ([db4aedd](https://github.com/siemens/element/commit/db4aedd3907891bb7882a9c31948f6e22ada13a2))
* **info-page:** add unified description input ([cf467e8](https://github.com/siemens/element/commit/cf467e8c87f5428afaf860bc4a4b8b112ea83c91)), closes [#3154](https://github.com/siemens/element/issues/3154)
* **live-preview:** expose embeddable preview elements ([81e7728](https://github.com/siemens/element/commit/81e77284f0c48d9a2619d1db7283fc1815808604))
* **maplibre:** reveal cluster children on click ([a6c6671](https://github.com/siemens/element/commit/a6c6671f0d3fc8b2f5e8b324c18cb8b32613ccfa))
* **modal:** support Angular component input and output bindings ([fba39ba](https://github.com/siemens/element/commit/fba39bae94f1c78c1ec5967b74b5b7d45522b7bd))
* **navbar-vertical-next:** add leading navigation action slot ([5c0b36c](https://github.com/siemens/element/commit/5c0b36cb7f1024f6e500135082a45a2e94149be9))
* **result-details-list:** support horizontal orientation ([9714956](https://github.com/siemens/element/commit/9714956e1066efb714f8a3b9e96bfe95836a7469))
* **search-bar:** allow input through content projection ([6363e2b](https://github.com/siemens/element/commit/6363e2b8456bc67646be6ca9e9af38eeeb6cb6df))
* **select:** custom select support aria-labelledby ([4e88db6](https://github.com/siemens/element/commit/4e88db67bc00c5fc7481e902cd9a7cf23a30ad64))
* **select:** support explicit Tab dismissal for custom dropdowns ([dad655a](https://github.com/siemens/element/commit/dad655ac137f1e08e774d5db53850995fa14d6e7))
* **side-panel:** add subHeading input to side panel content ([5c031cd](https://github.com/siemens/element/commit/5c031cde32706899602c03f42bdd20a54bce3484))
* **tour:** optional image for tour steps ([2a0acd5](https://github.com/siemens/element/commit/2a0acd5e6d4c1d620674883430550cde5f22160a))


### Bug Fixes

* **angular:** prevent subscription and focus-monitoring leaks ([1587cce](https://github.com/siemens/element/commit/1587cce70bee4e461a7feaf0bf91ccf50edf9546))
* **card:** show tooltips for truncated header text ([417b221](https://github.com/siemens/element/commit/417b221427cee9c69b08e8f22218b20f5a0fdb35))
* **carousel:** settle on the clicked slide when animation frames repeat a timestamp ([f0432c3](https://github.com/siemens/element/commit/f0432c390123044719d395f40fe25986d043c94d))
* **chat-messages:** use tertiary styling for the send button ([46b5bac](https://github.com/siemens/element/commit/46b5bacd0ac95c2fb615c2e37ed30e5bbd6e56e4))
* **color-picker:** clear selected color preview when resetting selection ([6dd39fb](https://github.com/siemens/element/commit/6dd39fb72ef7d526f144beed749634c854771337))
* **dashboard:** preserve document scroll behavior when restoring cards ([c83a9d2](https://github.com/siemens/element/commit/c83a9d2c61d5adc49f35aacd996670382b0e0ed3)), closes [#3166](https://github.com/siemens/element/issues/3166)
* **density:** align default spacing with design tokens ([c1bdd5a](https://github.com/siemens/element/commit/c1bdd5a34f141b8c26b63405a90f9206d16a9a33)), closes [#3051](https://github.com/siemens/element/issues/3051)
* **landing-page:** reduce padding below the xxl breakpoint ([f274e53](https://github.com/siemens/element/commit/f274e53329da11ec3afcae460237a0bafae0137a))
* **list-details:** use an icon-only ghost back button ([dc9309d](https://github.com/siemens/element/commit/dc9309d1f927ccc71e1663dbfb39e16766fc5772))
* **live-preview:** honor initial root font size in preview URLs ([1605a18](https://github.com/siemens/element/commit/1605a1826ba1ac4d644a0f1e111152f417186b3e))
* **live-preview:** keep clear log icon visible on hover ([e2bc2b9](https://github.com/siemens/element/commit/e2bc2b95e2805ba770bea88d64da436406ca0786))
* **maplibre:** increase space between cluster circle and content ([ba0edb4](https://github.com/siemens/element/commit/ba0edb4caf3078c927a6d9cd24eaae179290832e))
* **modal:** remove dialogs closed during their opening animation ([0ce8116](https://github.com/siemens/element/commit/0ce8116a9863a994bdcabc0f1dfb580d94ef9983)), closes [#3184](https://github.com/siemens/element/issues/3184)
* **nav:** remove rounded corners from router tabs ([483f26a](https://github.com/siemens/element/commit/483f26aa3fe199a5b320c6b25c796e14697e84e2))
* **photo-upload:** prevent crop dialogs from opening after destruction ([58e165c](https://github.com/siemens/element/commit/58e165ce37f4b9cfe73b2913faf4151e70309834))
* **select:** include null in custom select value types ([2f4010a](https://github.com/siemens/element/commit/2f4010afb7b6a18c5495c96a85665fe1e2edc46e))
* **select:** preserve combobox semantics for readonly selects ([52741f5](https://github.com/siemens/element/commit/52741f554a5486f7789ebb330a4834e484068f42))
* **select:** reflect values set in valueChange handlers or mutated in place ([a89a208](https://github.com/siemens/element/commit/a89a208a3532104d0231cd23eb5741fefd58b795))
* **side-panel:** discard pending resize events on destroy ([44fcd9c](https://github.com/siemens/element/commit/44fcd9c4ae172c0a403343ca602f6f3d49471c5f)), closes [#3185](https://github.com/siemens/element/issues/3185)
* **side-panel:** preserve fullscreen while opening ([db26e02](https://github.com/siemens/element/commit/db26e020b934902a206abf28872c0e102d8686c3))
* **status-bar:** cancel pending animation timers on destroy and mode changes ([79bd263](https://github.com/siemens/element/commit/79bd2634593b05aa0ab665c4d5e044348c31cfcb))
* **tabs:** preserve router-link tab routes on page load ([7e57dc5](https://github.com/siemens/element/commit/7e57dc5a81a6513cf57239dd066c67a63274806b)), closes [#3214](https://github.com/siemens/element/issues/3214)
* **theme:** align overlay and expanded component shadows ([bad21d2](https://github.com/siemens/element/commit/bad21d2412199a4bc77503774046de643189d34e))
* **theme:** remove generated styles when the theme service is destroyed ([4df486e](https://github.com/siemens/element/commit/4df486ebac58b15e6fd13b75f4132bcc1ac2f259)), closes [#3166](https://github.com/siemens/element/issues/3166)
* **tour:** align tour step number position with design pattern ([3c4f6f5](https://github.com/siemens/element/commit/3c4f6f50ec31a264c5b4e41faa02a58cdbd00dc8))
* **tree-view:** keep labels stable when lazy loading completes ([10c8480](https://github.com/siemens/element/commit/10c848022b42b5818234db63c9322fd56c495212)), closes [#3196](https://github.com/siemens/element/issues/3196)
* **typeahead:** avoid slow and incomplete token matching ([300dda0](https://github.com/siemens/element/commit/300dda0c48374507f6a3f5610689d46631e03f17))


### Performance Improvements

* **tree-view:** reduce repeated checks when updating items ([028bf99](https://github.com/siemens/element/commit/028bf99cb0b6a5753d6071e1fc3b36407cebbfee))


### NOTES

* **chat-messages:** Migrate chat actions from `MessageAction` to `MenuItemAction`.

    Removed `MessageAction` from `@siemens/element-ng/chat-messages`.
    Import `MenuItemAction` from `@siemens/element-ng/menu` instead and add
    `type: 'action'` to each action object. The `actions` and `secondaryActions`
    inputs of `SiAiMessageComponent`, `SiUserMessageComponent`, and
    `SiChatInputComponent` now accept `MenuItemAction[]`; `secondaryActions` no
    longer accepts other menu item types.

    The sending and interruptible inputs of `SiChatInputComponent` are now
    boolean model signals without attribute coercion. Use boolean property
    bindings, such as `[sending]="true"`, instead of bare or string-valued
    attributes.


### DEPRECATIONS

* **info-page:** SiInfoPageComponent.copyText and SiInfoPageComponent.instructions are deprecated. Use SiInfoPageComponent.description instead.

* **search-bar:** following inputs and output properties on `si-search-bar` are deprecated in favor of a projected input.

    Project an `<input siSearchBarInput>` into `<si-search-bar>` and migrate
    the deprecated APIs as follows:

    - placeholder: Set placeholder on the projected input.
    - value: Set value or bind a form control on the projected input.
    - readonly: Set readonly on the projected input.
    - disabled: Set disabled on the projected input or its form control.
    - maxlength: Set maxlength on the projected input.
    - prohibitedCharacters: Use reactive form or Signal Forms validation.
    - debounceTime: Handle debouncing with Signal Forms or apply RxJS
      debounceTime to a reactive FormControl's valueChanges.
    - searchChange: Observe FormControl.valueChanges or the field value
      signal with Signal Forms.

* **typography:** Custom typography SASS variables

    Use $si-sys-typography-<style>-<property> instead of style-specific
    $si-font-size-*, $si-line-height-*, and $si-font-weight-* variables,
    and the $si-font-family / $si-font-family-mono variables.

# [51.6.0](https://github.com/siemens/element/compare/v51.5.0...v51.6.0) (2026-10-27)


### Features

* **dashboards:** support custom header in flexible dashboard ([c1d011c](https://github.com/siemens/element/commit/c1d011ca141335b9a2df207dc41c94b71da2ea91))
* **dashboard:** support custom header via content projection ([92bac1d](https://github.com/siemens/element/commit/92bac1de05c890d922a1def963ffa4c472f5f0e9))


### Bug Fixes

* **application-header:** allow to customize account item title and tooltip ([9501f12](https://github.com/siemens/element/commit/9501f1239b57bf988e3981c7ae16980740abfb8f))
* **application-header:** reveal truncated launchpad labels on focus ([db82611](https://github.com/siemens/element/commit/db82611b972cc216533418b14eb1cbaf0f29e3ba)), closes [#2999](https://github.com/siemens/element/issues/2999)
* **datepicker:** ensure datepicker is WCAG 2.5.3 compliant ([bc92c32](https://github.com/siemens/element/commit/bc92c32d4567549712a77a1a1fd3874c49ddfbf9)), closes [#3014](https://github.com/siemens/element/issues/3014)
* **filtered-search:** reposition dropdown after pasting criteria ([b9e209f](https://github.com/siemens/element/commit/b9e209fb508444b7e0509e0508287a299b8785a4))
* **notification-item:** ensure notification-item is WCAG 2.5.3 compliant ([a58c23f](https://github.com/siemens/element/commit/a58c23f9acd51a8c71bd2031e2c16babd6729d01)), closes [#3014](https://github.com/siemens/element/issues/3014)

# [51.5.0](https://github.com/siemens/element/compare/v51.4.0...v51.5.0) (2026-10-23)




### Features

* **dropdown:** align item labels with leading icons ([58b05a8](https://github.com/siemens/element/commit/58b05a8c3f577ec758d7701952977f54a29d9db9))
* **formly:** support ngx-formly v10 ([4ad8ef4](https://github.com/siemens/element/commit/4ad8ef496f2903d0701f047f27fef9c997dc206b))
* **formly:** support ngx-formly v9 ([640a286](https://github.com/siemens/element/commit/640a2864de59e0b346e73f23e572bbb593863b9a))
* **list-item:** support selected and disabled action states ([2efb15d](https://github.com/siemens/element/commit/2efb15d4a454d539417652f465f997f38bea7059))
* **list-item:** support vertically centered indicators ([2ff59ad](https://github.com/siemens/element/commit/2ff59ad7d37312463490d54e3997d381c32f3e8c))
* **loading-spinner:** support loading text below spinner ([6ce5db2](https://github.com/siemens/element/commit/6ce5db2d8d7306794f0179674a9275a81475105e))
* **split:** support `.align-heading-start` to change horizontal collapsed title direction ([2360b8f](https://github.com/siemens/element/commit/2360b8f4bbdb1241516603355ed415d5a22bded9))
* **theme:** add indeterminate state to switch ([41fd000](https://github.com/siemens/element/commit/41fd0000872dec1802b80d09ad17a3970158d5af)), closes [#2826](https://github.com/siemens/element/issues/2826)


### Bug Fixes

* **application-header:** align mobile submenu text with parent labels ([0040ceb](https://github.com/siemens/element/commit/0040cebf814b3133d8734d1b4db1c66dcb2c963b))
* **carousel:** support rtl navigation ([536c52f](https://github.com/siemens/element/commit/536c52f9592ce29b8540e1a18591e4f25a43a784))
* **charts/custom-legend:** fix icon spacing in rtl ([1867f28](https://github.com/siemens/element/commit/1867f288f72d78ba1d1e5fead8524971e8e2dffd))
* **charts:** escape tooltip content to prevent XSS ([267e338](https://github.com/siemens/element/commit/267e33897654024543a655497b72abd6666e5e45))
* **datatable:** use thinner header border ([04d8ecb](https://github.com/siemens/element/commit/04d8ecbb143f5004a8b59b0a3acb6a0955e2324a)), closes [#2908](https://github.com/siemens/element/issues/2908)
* **list-item:** prevent title-aligned avatars from being distorted ([1327853](https://github.com/siemens/element/commit/132785387c84e86b00fa46024b868b5d30def943))
* **list:** simplify divider selector ([eec2a4d](https://github.com/siemens/element/commit/eec2a4df88cf43b0f6a80c84881851a112fe23e4))
* **live-preview:** ensure mobile mode is fully set during initialization ([aed5efe](https://github.com/siemens/element/commit/aed5efea35f489d76d8685a4ec71b1ccf57a077f))
* **live-preview:** prevent external links from accessing the preview window ([ff9d6f5](https://github.com/siemens/element/commit/ff9d6f5580f6bd8b107865be61237389b380a44a))
* **live-preview:** validate iframe message origin and source ([044150e](https://github.com/siemens/element/commit/044150ecad38f18e92706c612342fc89e5580171))
* **markdown:** prevent CSV formula injection ([63317d4](https://github.com/siemens/element/commit/63317d452539283aa8ff903fba5e87fa47a7c344))
* **modal:** schedule ghost-click guard outside Angular zone ([23d2b16](https://github.com/siemens/element/commit/23d2b16516c997665b6b2b22a4a1eda551085d46))
* **native-charts-ng:** don't highlight single mode gauge series on hover ([8df9860](https://github.com/siemens/element/commit/8df986059dcb62fe59843343f81be080339cf30a))
* **pills-input:** preserve spaces while typing CSV tags ([54e085d](https://github.com/siemens/element/commit/54e085df4933b2f117217032615bffa223111fdd))
* **pills-input:** prevent whitespace-only tags ([cd5a0e4](https://github.com/siemens/element/commit/cd5a0e420b0f07b0d00abee7e2c9cf9a75066149))
* **popover:** add `aria-haspopup` to trigger ([78713ed](https://github.com/siemens/element/commit/78713edb6f1bee568dd09bc59d733a75eefd1987))
* **popover:** use trigger as fallback dialog label ([1b5cfb0](https://github.com/siemens/element/commit/1b5cfb0d1efa8244d988db17ad196eb69391c2fc))
* **side-panel:** navbar shouldn't overlap side-panel overlay fullscreen mode ([2577d23](https://github.com/siemens/element/commit/2577d23bf0606d666eb06ba6ed7d9b4619475e0b)), closes [#2016](https://github.com/siemens/element/issues/2016)
* **skip-links:** focus first tabbable descendant of non-focusable targets ([083f1cf](https://github.com/siemens/element/commit/083f1cf917588b2d53196f981c65f55f9c59d619))
* **split:** move collapsed label position to top ([40a4b66](https://github.com/siemens/element/commit/40a4b6609d332e9b90eacc10c4be62c53dc28ef8)), closes [#2894](https://github.com/siemens/element/issues/2894)
* **status-bar:** improve si-status-bar appearance in compact mode ([1d64e4e](https://github.com/siemens/element/commit/1d64e4e7562084d529f438dcfb898f31b02123df)), closes [#2993](https://github.com/siemens/element/issues/2993)
* **table:** use correct table header font weight semi-bold ([96e0764](https://github.com/siemens/element/commit/96e0764598765e6e1bb5131dd285c5138d10805d))
* **table:** use thinner HTML table header borders ([0de1454](https://github.com/siemens/element/commit/0de1454ec017b01a50d5df11d4b959f256da94fc)), closes [#2908](https://github.com/siemens/element/issues/2908)
* **theme:** base list dividers on list-item classes ([37eca46](https://github.com/siemens/element/commit/37eca46154807e2440e718b83d782188eacd2fed))


### Performance Improvements

* **schematics:** cache declaration files in tree-aware compiler host ([ff6fec0](https://github.com/siemens/element/commit/ff6fec02c1be4a772afc7c1d7ba7edb6f1691d00))


### NOTES

* **charts:** Built-in tooltips now display labels, names and values as plain text.

    HTML tags such as `<b>` and `<br>` are displayed literally. Pass raw strings
    rather than pre-escaped strings to avoid double-escaping. Null and
    undefined values display as empty text. Custom tooltip formatters remain
    unchanged and must escape untrusted content themselves.

* **dashboards/widget-catalog:** The widget catalog has a new visual appearance.

    Widgets use divider-separated ghost list items inside a shared card.
    The circle status indicator is replaced by a regular icon, and the empty
    state shows a search icon with "No widgets found" and "Refine search".
    Applications with visual regression tests covering the widget catalog
    need to update their snapshots.

# [51.4.0](https://github.com/siemens/element/compare/v51.3.0...v51.4.0) (2026-10-08)




### Features

* **filtered-search:** support semicolon-separated free-text pills ([fbb3f45](https://github.com/siemens/element/commit/fbb3f451f22f9ab1f06bf8d69833f480d1284174))
* **formly:** support ngx-formly v8 ([3063853](https://github.com/siemens/element/commit/3063853b4440e6896fa498aeca60eb66b321bbe3))
* **maplibre:** provide cluster popover ([e149ed0](https://github.com/siemens/element/commit/e149ed037731f57cf5819068e0fe32a718ef0720))
* **skills:** add Siemens Element skill ([c6b35cd](https://github.com/siemens/element/commit/c6b35cdf0025488f3d63369219add913ff4b4aab))
* **theme:** support dynamic dom target in `SiThemeService` ([c09c257](https://github.com/siemens/element/commit/c09c257e547de37cb9ccbb0eec91830555caf26a))
* **tooltip:** add overflow tooltip directive ([e39801c](https://github.com/siemens/element/commit/e39801c22fe0eae462b22dc1520696ade530df57))


### Bug Fixes

* **chat-messages:** remove unnecessary padding from chat container ([090a04c](https://github.com/siemens/element/commit/090a04ca9b1a58977d277d9642c03656c5ebc507))
* **filtered-search:** emit search once when clearing a criterion ([e371c06](https://github.com/siemens/element/commit/e371c06924593bf12ca1a6306b2615385defb1b9))
* **filtered-search:** resolve pasted criterion labels and values ([99d466c](https://github.com/siemens/element/commit/99d466cb9ea34f6ef929135ae83fb952c36ae67c))
* **formly:** suppress unchanged option label translations ([6ae2304](https://github.com/siemens/element/commit/6ae23048970b618f0ed2af9a91b99dce738f5d35))
* **list-item:** align padding with design specs ([11a81ba](https://github.com/siemens/element/commit/11a81ba27cf29ad7af238511ef4485df31a5227c)), closes [#2866](https://github.com/siemens/element/issues/2866)
* **popover:** clear pending focus timeout on destroy ([822c3de](https://github.com/siemens/element/commit/822c3de62941b6fde7134a7c03b8d72e2bd65cc8))
* **tooltip:** dismiss visible tooltips on global Escape presses ([18a6319](https://github.com/siemens/element/commit/18a6319d1feb9cc56988beafd95b5a4e7fd699d0)), closes [#1846](https://github.com/siemens/element/issues/1846)
* **tooltip:** show overflow tooltips only for horizontally truncated text ([40c0725](https://github.com/siemens/element/commit/40c0725e4102d77a0ca7b7441b02d8a842d09d1c))
* **tree-view:** treat full row as selectable target ([069eba5](https://github.com/siemens/element/commit/069eba55a406a029fc37139730e352daa37b001a))


### DEPRECATIONS

* **dashboard:** `ScrollbarHelper` service is deprecated and will be removed
    in v52. Use `element.offsetWidth - element.clientWidth` on the
    scrollable element instead.

# [51.3.0](https://github.com/siemens/element/compare/v51.2.0...v51.3.0) (2026-09-30)


### Features

* **drag-drop:** add optional drop-line-placeholder style ([6cced69](https://github.com/siemens/element/commit/6cced69a0af3ca47742003350eb6177f5787eaa6)), closes [#2692](https://github.com/siemens/element/issues/2692)


### Bug Fixes

* **datepicker:** emit null instead of undefined for empty date input ([9b94e5c](https://github.com/siemens/element/commit/9b94e5cb526ee15756d5fc054c742ffeff77d272)), closes [#2850](https://github.com/siemens/element/issues/2850)
* **filtered-search:** reposition typeahead after clearing a pill ([c75e39c](https://github.com/siemens/element/commit/c75e39cc7931187a83a4396db76b3be9b626516b))
* **form:** avoid layout shift of radio fieldsets without errors ([50637da](https://github.com/siemens/element/commit/50637daa2fd21a37ab99184d1b3411de893d8886))
* **number-input:** emit null instead of undefined for empty value ([019b0b5](https://github.com/siemens/element/commit/019b0b551ab9b23658745cf302d42680df2912d0)), closes [#2850](https://github.com/siemens/element/issues/2850)
* **schematics:** migrate SiHeaderSiemensLogoComponent to SiHeaderLogoDirective ([fb5eba4](https://github.com/siemens/element/commit/fb5eba436d397ff2c542005806c6a6f7648d7046)), closes [#2810](https://github.com/siemens/element/issues/2810)
* **timepicker:** emit time after re-entering a cleared time component ([47618d9](https://github.com/siemens/element/commit/47618d955dde6fa6d9d589c57f8477910097b921)), closes [#2850](https://github.com/siemens/element/issues/2850)

# [51.2.0](https://github.com/siemens/element/compare/v51.1.0...v51.2.0) (2026-09-29)




### Features

* **dashboards-ng:** support gridstack v14 ([e6a85e0](https://github.com/siemens/element/commit/e6a85e0bd4286c274f9c5fca43a105661c381293))
* **dashboards:** add support for module federation v22 ([9a982f8](https://github.com/siemens/element/commit/9a982f8aaab2f7a9c25b261af9d360e088d7da3a))
* **dashboards:** support icon in widget heading ([f636c03](https://github.com/siemens/element/commit/f636c0338604cdb4197523018fea4e4bf6a6acb6))
* **live-preview:** support rendering examples in dedicated application ([7ac5f7f](https://github.com/siemens/element/commit/7ac5f7f0dce88f77d1fa529d7afaaee72afa8bb0))
* **maplibre:** toggle icon between map and globe mode ([65e0e5f](https://github.com/siemens/element/commit/65e0e5f07a63ed8780fe334ebf70352af6b3193a))
* **native-charts:** optional marker for nchart-gauge ([d5668ac](https://github.com/siemens/element/commit/d5668ac90d0b03e7ce6d5f107246db73010a17c9))
* **utilities:** support overflow clip ([6957fe1](https://github.com/siemens/element/commit/6957fe1e0874d699100dfbecc48adec9df6ae515))


### Bug Fixes

* **dashboards:** make @module-federation/runtime peer Dep optional ([cf4d8a0](https://github.com/siemens/element/commit/cf4d8a0d1b6e7aeb806de3f7f9be15afb10e8e5b))
* **dashboards:** preserve focus on card expand collapse ([d56ff26](https://github.com/siemens/element/commit/d56ff263fa2deb9737fc14f6d2ebfd2d3bcda236))
* **datatable:** align header with UX ([ece272d](https://github.com/siemens/element/commit/ece272d770eafd716b2858306c6b0b759f4d3e5e))
* **overlay:** use native origin edge alignment ([382194f](https://github.com/siemens/element/commit/382194f3fe3f995dc4a753cd12ce7df632a310eb)), closes [#808](https://github.com/siemens/element/issues/808)
* **pagination:** disable navigation when no pages exist ([6f4d406](https://github.com/siemens/element/commit/6f4d406c3afc8054cb0c140e17318cd151e7517f)), closes [#2766](https://github.com/siemens/element/issues/2766)
* **tabs:** prevent overflow menu button from flickering during resize ([49947a3](https://github.com/siemens/element/commit/49947a3ce28f462fabdfdd995fa1b2f6e64b9be1)), closes [#2732](https://github.com/siemens/element/issues/2732)


### NOTES

* **live-preview:** Several symbols from the live-preview removed from the public API.
    Those were never intended for public usage, thus this is not a breaking change.

# [51.1.0](https://github.com/siemens/element/compare/v51.0.1...v51.1.0) (2026-09-21)


### Features

* **navbar-vertical-next:** implement mobile flat group functionality ([7c44799](https://github.com/siemens/element/commit/7c447999f5080fd8cbe36288ecb9c9a0d40f77fa))


### Bug Fixes

* **auto-collapsible-list:** fix memory leak ([1e54467](https://github.com/siemens/element/commit/1e54467f3515891901bd2fd2cb86b9cfb0db4128))
* **charts:** fix potential memory leak due to event listeners ([434c8af](https://github.com/siemens/element/commit/434c8af0c712e8d07238fb38f92c54fb0862ba4e))
* **live-preview:** fix memory leak ([0525730](https://github.com/siemens/element/commit/05257304dc759145f8cee6a5276ac3269969bb8e))
* **resize-observer:** fix memory leak when never subscribed to observer ([ba35136](https://github.com/siemens/element/commit/ba351362c5363a1a7df092dd603de7d291420766))
* **schematics:** remove test files and imports ([b5a2b66](https://github.com/siemens/element/commit/b5a2b669be3ce9371cf990131783198cee90adf5)), closes [#2795](https://github.com/siemens/element/issues/2795)
* **theme:** fix selection buttons with only icons on Firefox ([43af0e7](https://github.com/siemens/element/commit/43af0e7fcca10818290cf763af746db6c407c9af))

## [51.0.1](https://github.com/siemens/element/compare/v51.0.0...v51.0.1) (2026-09-17)


* Revert "refactor(notification-item): deprecate component" ([a9df4a9](https://github.com/siemens/element/commit/a9df4a940417bd4163bf66bcd6a6a31b2ff34a78))


### Bug Fixes

* **card:** align header icon with heading ([b854ca3](https://github.com/siemens/element/commit/b854ca3129f07553ae59f21b2cfcb79cd88af86c))
* **card:** omit undefined heading ids ([690fd4b](https://github.com/siemens/element/commit/690fd4b8d00befdfeb14017bb60ad6c9e4f0f477))
* **dashboards:** prevent widget move and resize in expanded mode ([02f9d1e](https://github.com/siemens/element/commit/02f9d1e45cca1be4e65a971915541e35bcb5100e))
* **theme:** rename color tokens ([c5008c3](https://github.com/siemens/element/commit/c5008c3e43e994e25ac20085f40854fe38ee6a0d))


### NOTES

* **theme:** Semantic color tokens gained a color group segment.

    This is an emergency correction of the already released 51.0.0 names to align with the Siemens Design Language, shipped as a patch.

    Renamed every system color token from si.sys.<group>.* to si.sys.color.<group>.*, for example `$si-sys-background-0` to `$si-sys-color-background-0` and `--si-sys-text-primary` to `--si-sys-color-text-primary`.

    Run `ng update @siemens/element-ng` to apply the 51.0.1 schematic. If you import generated brand dist files, update `si-dark.*` and `si-light.*` to `si-sys-color.dark.*` and `si-sys-color.light.*`, `si-typography.*` to `si-sys-typography.default.*`, and `si-sys-classes.*` to `si-sys-color-classes.*`.

# [51.0.0](https://github.com/siemens/element/compare/v50.0.0...v51.0.0) (2026-09-10)

[Release blog post: "Welcome Element v51!"](https://blog.siemens.com/2026/09/welcome-element-51/)


### Features

* **angular:** update to angular version 22 ([9b00425](https://github.com/siemens/element/commit/9b004258d08c5cc6cc542af4f677308d6375ba44))
* **cdk/overlay:** expose scroll strategies ([766d401](https://github.com/siemens/element/commit/766d401e354a248be84ff7189b8e1718d5525b09))
* **chat-messages:** add AI activity trace ([5d34fcb](https://github.com/siemens/element/commit/5d34fcbabd00eb1e2aae63a5d71993a25639fbd6))
* **chat-messages:** add content projection to messages ([fe1b220](https://github.com/siemens/element/commit/fe1b2209d17825a6b2b63a1f7910692d342de900))
* **chat-messages:** add follow-up prompts ([49b0f80](https://github.com/siemens/element/commit/49b0f80261521f950939cc419d116e27f75e81a5))
* **chat-messages:** add sources to si-ai-message ([4d67760](https://github.com/siemens/element/commit/4d677607027c844496ed347ddf6b81c89e50552a))
* **dashboards-ng:** support bulk add from widget catalog ([ff9dfa4](https://github.com/siemens/element/commit/ff9dfa4b34ab999d14ce2759e404c428d09597f4))
* **datatable:** support `@siemens/ngx-datatable` v27 ([3485573](https://github.com/siemens/element/commit/34855731b7a5fa2f19e941f87a6e4b49e97a237d))
* **datatable:** support striped rows in ngx-datatable ([79facb6](https://github.com/siemens/element/commit/79facb6c1b89ca4fef8c58b4437da8730a52d310))
* **dropdown:** update background color to background-3 ([ba611a2](https://github.com/siemens/element/commit/ba611a27f78551eeb9f65817d370f8b76866d150)), closes [#2661](https://github.com/siemens/element/issues/2661)
* **file-uploader:** merge upload texts into single button label ([82acd6e](https://github.com/siemens/element/commit/82acd6e04b7b91f8360e426c3122682b225e5a9d))
* **formly:** add ngx-formly v7 support ([0c68442](https://github.com/siemens/element/commit/0c6844208f12586907d0b3979215f57464c99144))
* **forms:** new `form-col-layout` classes for CSS only responsiveness ([ad1fc6e](https://github.com/siemens/element/commit/ad1fc6e5091c6e362dfba197232d9f5171e47e81))
* **form:** support Angular's signal forms with new `si-form-field` ([98fa995](https://github.com/siemens/element/commit/98fa995320a24a40990dd3ed51354277a3e68a95))
* **http-error-pages:** add HTTP error pages component with SVG illustrations ([acf260a](https://github.com/siemens/element/commit/acf260a9be41ec4836c7e729420119aa3f8b01d7))
* **info-page:** adjust illustration size and spacing defaults ([7834d2f](https://github.com/siemens/element/commit/7834d2f4957bb7eaef1a7f5f58de6176052343d4))
* **landing-page:** use outlined card for EULA content ([526bac8](https://github.com/siemens/element/commit/526bac8b534787210d4e0149a7695cbd94a70610))
* **list-details:** support configurable split unit for list pane ([942a999](https://github.com/siemens/element/commit/942a9999e4cf2e8328d1c426ef309774cd621fa0))
* **list-item:** add list variants and improve examples ([579f7eb](https://github.com/siemens/element/commit/579f7ebd8fbd56a5ca4e1c97395348f500e9532a)), closes [#2634](https://github.com/siemens/element/issues/2634)
* **list-item:** introduce new styles ([53c302a](https://github.com/siemens/element/commit/53c302ac2d9220804a11d46c81e1a28cabea3b4b)), closes [#1641](https://github.com/siemens/element/issues/1641)
* **live-preview:** support relative imports in loader via rel=true ([2c6fc3c](https://github.com/siemens/element/commit/2c6fc3c3f52ad0ceb68266c604b845235a36727f))
* **main-detail-container:** support configurable split unit for main part ([c001490](https://github.com/siemens/element/commit/c001490418fa42a8f827aef83f00ef9dc7bb1f28))
* **map-styles:** introduce new library `@siemens/map-styles` ([a1e69ce](https://github.com/siemens/element/commit/a1e69ceebf711bcbaa29a985a5299af0ccf1be1c))
* **maplibre:** provide `injectSiMapTranslations` signal with default translations ([6c58a2a](https://github.com/siemens/element/commit/6c58a2a93c23b0e9f1c3f09e2ab7823058e43471))
* **maplibre:** provide basic theme for maplibre ([967ad01](https://github.com/siemens/element/commit/967ad0127073a003ad9e739fa22fa0a44b05341c))
* **maplibre:** provide cluster visualization via si-cluster-source ([5c78723](https://github.com/siemens/element/commit/5c787233f59def19e2896ec97ca49c0ce64ee07d))
* **maplibre:** provide status marker component ([ab9b859](https://github.com/siemens/element/commit/ab9b859e00a0980df76e37b1e994aec4cd352a59))
* **markdown:** copy/download as CSV for tables ([8fa45cc](https://github.com/siemens/element/commit/8fa45ccf62a26bc87478e7ebbdc43251a29f7632))
* **markdown:** custom directive for rendering tabset/tabs ([d81ed3c](https://github.com/siemens/element/commit/d81ed3c60a1e69b541ead53db9451b0645a20f93))
* **markdown:** handle directive `:cite[name]` like `[name]` citation ([3cef2a9](https://github.com/siemens/element/commit/3cef2a92aa5e77d3505fae18228ec89c693eaab0))
* **markdown:** make tables scroll horizontally if needed ([75bb09d](https://github.com/siemens/element/commit/75bb09d2925cd3fe53633d23bb3fef408d01f0c7))
* **markdown:** markdown rendering component ([6178e9c](https://github.com/siemens/element/commit/6178e9c8ba11a38265cfdd71ae31bd63f5494261))
* **markdown:** special handling for file: links ([957cc55](https://github.com/siemens/element/commit/957cc551c754cd1fa850d74f4c043e5508902b9b))
* **markdown:** support filename in code block through meta ([dc1e173](https://github.com/siemens/element/commit/dc1e173b77dfeaf98047a4176c3dc0c256c591ff))
* **markdown:** support markdown directives and add a callout directive ([a17bc2a](https://github.com/siemens/element/commit/a17bc2aba908e58962576c0e485408fb0dec20d6))
* **markdown:** support source citations ([4446cf9](https://github.com/siemens/element/commit/4446cf96c6a74e259c7570687f9842115863b14e))
* **navbar-vertical-next:** add label input to navbar items instead of using ng-content ([fea322f](https://github.com/siemens/element/commit/fea322f9e47e91e8bec0d2e9dbf188e7f3b9dffe))
* **navbar-vertical-next:** open items in overlay menu when chip is clicked ([030b370](https://github.com/siemens/element/commit/030b370f57e257a832ff9c1f99aca9778bebe46e))
* **navbar-vertical-next:** update aria-haspopup attributes and refine dialog structure in tests ([346d049](https://github.com/siemens/element/commit/346d049fbe36a06c985a547265ef8dc397af10e3))
* **schematics:** add launchpad factory symbol removal instruction ([f192c2f](https://github.com/siemens/element/commit/f192c2f8ecc5b46489c107e580ecfad50f1e292a))
* **schematics:** add migration data for btn-ghost and btn-primary-ghost naming convention ([470117c](https://github.com/siemens/element/commit/470117c47511991b594ffc4b513f0f1e0b12698f)), closes [#1882](https://github.com/siemens/element/issues/1882)
* **schematics:** add migration for icon status removal and symbol renaming ([e231829](https://github.com/siemens/element/commit/e2318298161ef13a05ae31df01882afb17e7f82f))
* **schematics:** add migration for updating deprecated CSS properties ([5d1405c](https://github.com/siemens/element/commit/5d1405c534cb1fc9234a3cd049e61e236206a7c9))
* **schematics:** add schematics and migration for deprecated css property ([3bd970c](https://github.com/siemens/element/commit/3bd970cefd622ab685d14ced2847e2f845c3670f))
* **schematics:** add schematics for button class migration in si-select ([c0585f2](https://github.com/siemens/element/commit/c0585f2492eb035006f454203df3d72289b84ff8))
* **schematics:** add schematics for deprecated typography styles migration ([9f6a1de](https://github.com/siemens/element/commit/9f6a1de64bebd1044c67a3f91f788e582b66c46b))
* **schematics:** add schematics for maps input migration ([f0ab0b0](https://github.com/siemens/element/commit/f0ab0b034a411a53e5f530bc1087e10807b9d893))
* **schematics:** add typography variables for schematics and add tests for typography variables ([758ef03](https://github.com/siemens/element/commit/758ef03c3a2cc6fc44970fcbcfa1405c9ec7ed21))
* **schematics:** provide schematics for si-tabset-legacy migration ([9700122](https://github.com/siemens/element/commit/9700122d43350fcb53b216088591c1da68934c9e))
* **select:** support custom template for selected input values ([dcc8c33](https://github.com/siemens/element/commit/dcc8c3365e5ffd7e2af90be7f3d8a573c84376c6)), closes [#2713](https://github.com/siemens/element/issues/2713)
* **side-panel:** add back button slot for inner navigation ([d208787](https://github.com/siemens/element/commit/d208787e5b4648cda3e69ba9026c0b1b502d11b9)), closes [#2381](https://github.com/siemens/element/issues/2381)
* **source-chip:** add source chip component ([4a74ae7](https://github.com/siemens/element/commit/4a74ae787b4400a1ec89960ca21477483c4680a1))
* **split:** configure sizes per part via size and unit ([6f74f7c](https://github.com/siemens/element/commit/6f74f7c7bab8a4525d4e1462acd82e6827ad0da0))
* **split:** migrate showCollapseButton to collapsible ([6a8bf77](https://github.com/siemens/element/commit/6a8bf7765cbdb352d1456b0988b1163ae44595ca)), closes [#2596](https://github.com/siemens/element/issues/2596)
* **split:** migrate si-split to OnPush ([5c204c9](https://github.com/siemens/element/commit/5c204c95cfcac53ba781b3d5fc9940d85ac11469))
* **split:** remove scale input in favour of unit ([830989d](https://github.com/siemens/element/commit/830989d2cc0966735678633bbab77e2a74481809))
* **split:** rename collapse direction API ([b00533a](https://github.com/siemens/element/commit/b00533a8642d5d38549cc9ef76212a4c43a26a00))
* **system-banner:** add support for links and other content ([52dc174](https://github.com/siemens/element/commit/52dc174d1342d838d68c07b2bad6d9a6328ffa67))
* **system-banner:** update typography and dimensions ([7c47e8e](https://github.com/siemens/element/commit/7c47e8eb227bfbce45555fd518e3aace804cfa50)), closes [#2491](https://github.com/siemens/element/issues/2491)
* **theme:** align ghost button naming convention ([dbba17a](https://github.com/siemens/element/commit/dbba17ac848bb37a0d7581f7e1d1e7b000fdce50)), closes [#1797](https://github.com/siemens/element/issues/1797)
* **theme:** consumer defined root font size ([656712e](https://github.com/siemens/element/commit/656712ef92b1de0102b50807a19333c79e21b047)), closes [#2166](https://github.com/siemens/element/issues/2166)
* **theme:** expose new Siemens Design Langauge system tokens ([98e312d](https://github.com/siemens/element/commit/98e312d36b6afcf1a0bc160a566df82f39c1a7cb))
* **theme:** introduce generic CSS variable backed sizing map ([4b87633](https://github.com/siemens/element/commit/4b87633d4720d315d9eb0fa9983a15e0bfa86626))
* **theme:** new utilities based on system tokens ([e0707bc](https://github.com/siemens/element/commit/e0707bc0240090e562a483d991f76c0d4638b4e0))
* **theme:** support dynamic root selectors ([6467e23](https://github.com/siemens/element/commit/6467e23001e353b47ba4db7505f9309c9802d9c1))
* **theme:** turn line-heights into CSS variables ([61180d2](https://github.com/siemens/element/commit/61180d2053528a7c757df772eface2878380e038))
* **theme:** variable icon sizes ([f343d0a](https://github.com/siemens/element/commit/f343d0aa03b2d1c8cda3f8e7d92f6cc142875c02))
* **translate:** support @ngx-translate/core v18 ([28c1a8c](https://github.com/siemens/element/commit/28c1a8c996e5248873bfd8b4958576790781660d))
* **tree-view:** support tracking immutable items ([09784c2](https://github.com/siemens/element/commit/09784c2f53e26280e55dbf7e0dd4467527515468)), closes [#2405](https://github.com/siemens/element/issues/2405)
* **typography:** apply body paragraph typography to affected components ([5d65ccc](https://github.com/siemens/element/commit/5d65cccdf3ddf270448fde0a52381be7986b32e4)), closes [#2611](https://github.com/siemens/element/issues/2611)
* **typography:** update font definitions ([e4376c9](https://github.com/siemens/element/commit/e4376c986a499b035782ad34f3ab203e1664acc6))


### Bug Fixes

* **accordion:** prevent initial panel animation ([25e1895](https://github.com/siemens/element/commit/25e18959f65ccfbcc9d7d44b8b7ccf1910c58e90)), closes [#2347](https://github.com/siemens/element/issues/2347)
* **ag-grid:** restore pinned row shadows ([f79dcb8](https://github.com/siemens/element/commit/f79dcb835cb00fee46a7b8fcd8434e0e7190ba49))
* **application-header:** fix item size to be 44px (for RFS 16px) isof 46px ([9c955d7](https://github.com/siemens/element/commit/9c955d7b11b2dfe5047c11a78cb6359d6b1fed5f))
* **application-header:** launchpad `Show more/less` should have `aria-expanded` ([e4bfc6b](https://github.com/siemens/element/commit/e4bfc6b436522ce6571d1c30b121171578410109))
* **breadcrumb:** add space key activation to dropdown toggle ([3c20e31](https://github.com/siemens/element/commit/3c20e31194b24376971331ee29c17e18e03afa99))
* **breadcrumb:** remove obsolete dropdown styling ([53c1dc9](https://github.com/siemens/element/commit/53c1dc9ca344b28ff3dd08e736845257ab89fee2))
* **charts/theme:** add support for visualmap ([0ced159](https://github.com/siemens/element/commit/0ced15966016e570fe27830ac11d78a4884de0a8))
* **charts/theme:** update tooltip text and background color ([80419cc](https://github.com/siemens/element/commit/80419ccce1134e48fdc1cc0e05d50d69edfbcfc5))
* **chat-messages:** correct chat container spacing for activity message ([bbcf253](https://github.com/siemens/element/commit/bbcf253d99f0a922c6cef87c02c3ceb25abab4f0))
* **chat-messages:** display line only between adjacent activity messages or traces ([fa4708d](https://github.com/siemens/element/commit/fa4708d1bb12346181c160a8ebf4f67721f9733a))
* **chat-messages:** in si-chat-input restore primary action and attach button displaying ([e796418](https://github.com/siemens/element/commit/e796418d9017e510af84384a0f27e7b500eda7c9))
* **chat-messages:** pass messages to action handlers ([311d836](https://github.com/siemens/element/commit/311d836f8bef854714417219b6580211533ecc3f))
* **chat-messages:** use siTooltip for more actions in si-chat-input ([027d159](https://github.com/siemens/element/commit/027d159795c5179c350079ae78e49e979c37faaf))
* **dashboards-ng:** use svg icon for default placeholder ([7e14883](https://github.com/siemens/element/commit/7e1488390e6fd6719f53f2856dcc74000867c19f))
* **dashboards:** translate widget card heading aria label ([2da2bd6](https://github.com/siemens/element/commit/2da2bd6b509c52626f18427a778b6a89d5161ac4))
* **dashboards:** use correct aria roles for widgets in none edit mode ([1a20450](https://github.com/siemens/element/commit/1a2045014b829a53546e886e2764da269d423fa5))
* **datatable:** show complete header focus ring ([14ca682](https://github.com/siemens/element/commit/14ca68218af393e3fd94d2d2e2dc0bb74d061661))
* **date-range-filter:** align spacing with UX ([f113394](https://github.com/siemens/element/commit/f1133943db11b72bd31c23f6704a11f4a8e9c769))
* **date-range-filter:** support entering invalid date time values ([664a86a](https://github.com/siemens/element/commit/664a86ac1122f6c74949bfc4f14410e5fc937a84))
* **datepicker:** propagate date range validation to signal forms ([9022187](https://github.com/siemens/element/commit/9022187150e7f3f2de342d7a28ee502f03e75d43))
* **datepicker:** reset manually edited input value ([1e7d72e](https://github.com/siemens/element/commit/1e7d72e8b274861d950c2a3d61d634a7bdb26dea)), closes [#2574](https://github.com/siemens/element/issues/2574)
* **datepicker:** use btn-tertiary styling for header buttons ([d040d43](https://github.com/siemens/element/commit/d040d43dc603a29f0eb6d70a99bab65ca5ad17f7))
* **empty-state:** align icon size with figma specs ([b76be61](https://github.com/siemens/element/commit/b76be61338537cd6cede8a3252c055b647d99d67))
* **empty-state:** keep overflowing content reachable ([f1b23b2](https://github.com/siemens/element/commit/f1b23b231f3cedf4abfdc8052b118e460cff877c))
* **empty-state:** use relative size for icon ([a23915e](https://github.com/siemens/element/commit/a23915e47d3e942faf2e40c1d014531f289cab40))
* **filtered-search:** omit daterange specific properties from datepickerConfig ([7d00413](https://github.com/siemens/element/commit/7d00413d55c712fb011936a6a588dc987d1351a8))
* **filtered-search:** prevent vertical stretching ([981b88a](https://github.com/siemens/element/commit/981b88ae5b6d37f5642a39be994db4db6bb2bb6c))
* **form:** group template-driven radio buttons ([3a4bac9](https://github.com/siemens/element/commit/3a4bac9443734995072fbe5679f4356c8f54aa0b))
* **forms:** adjust form check spacing ([5734e54](https://github.com/siemens/element/commit/5734e54e5dc790cfe0c7edded4f82a5f71bef004)), closes [#612](https://github.com/siemens/element/issues/612)
* **live-previewer:** render examples on on active tabs ([e49f1eb](https://github.com/siemens/element/commit/e49f1eb77f35f996ef252ad53c78fee817ce0529))
* **maps-ng:** embed tooltip content as text instead of html ([e36ea79](https://github.com/siemens/element/commit/e36ea79557a0950a47cafb94fd1cc30711b56973)), closes [CVE-2026-66155](https://nvd.nist.gov/vuln/detail/CVE-2026-66155)
* **markdown:** make HighlightJS only auto-guess language in none specified ([af7425b](https://github.com/siemens/element/commit/af7425b685d05269b86076faa50876c3f97580b4))
* **menu-bar:** align border-radius with UX specs ([237e312](https://github.com/siemens/element/commit/237e31293cd2bdde6337d3eeeea6dfe7bc049fcd))
* **menu-bar:** ensure icon-only menu triggers have correct width ([4ecc76a](https://github.com/siemens/element/commit/4ecc76adf525b5afdca5490990ed5e6e2b785f13))
* **menu:** mark expanded dropdown trigger as active ([a8a96b2](https://github.com/siemens/element/commit/a8a96b2fd2caf2167f3ae0a3a1870e691760a898))
* **menu:** preserve submenus when items update ([978af4d](https://github.com/siemens/element/commit/978af4d60238a453ec14eccbd1a2b72683e633cc)), closes [#2335](https://github.com/siemens/element/issues/2335)
* **native-popover:** bring to top layer for special cases ([183a541](https://github.com/siemens/element/commit/183a541dde7770cdd8e19fefbd49c2ae27c2b470)), closes [#2619](https://github.com/siemens/element/issues/2619)
* **navbar-vertical-next:** update toggle button text and flyout accessibility ([79a9d00](https://github.com/siemens/element/commit/79a9d007ebbce063b7d412c453342076e73a81c7))
* **navigation:** use consistent icon sizes ([4e131d9](https://github.com/siemens/element/commit/4e131d95a95934d95f860c7bbb290e8115aaabf9)), closes [#2483](https://github.com/siemens/element/issues/2483)
* **password-toggle:** use ghost tertiary button ([832dea3](https://github.com/siemens/element/commit/832dea3f89f84cc39a07fccd4cb8935e99cc2a02))
* **popover:** emit current state visibility with siPopoverVisibilityChange ([3dd9301](https://github.com/siemens/element/commit/3dd93019b4af0b36483533222f778ab1ab272511))
* **popover:** reopen after close scroll strategy ([db555e4](https://github.com/siemens/element/commit/db555e463553d05ed2f6f0fb5bdede19b9e1915d))
* **result-details-list:** ensure running state changes don't cause a layout shifts ([47460b2](https://github.com/siemens/element/commit/47460b2c1abddfa9c68d8f51390f79cfeaef1e7f))
* **search-bar:** align with UX ([030d2ea](https://github.com/siemens/element/commit/030d2eac6727089c7c73cecbf493d2239d4aa3be))
* **search-bar:** disabled state styles on hover ([6c3da4e](https://github.com/siemens/element/commit/6c3da4e6ae8f058438fb1331b56da569c4b84084))
* **search-bar:** restore focus after clear ([25b3c68](https://github.com/siemens/element/commit/25b3c688b47d8dbea2d50ae4714887882318e828))
* **shadow-root:** sync overlay styles ([2f3b593](https://github.com/siemens/element/commit/2f3b593123fcce490e11f0198037432b655d768f)), closes [#2447](https://github.com/siemens/element/issues/2447)
* **split:** adjust handle size and cursor styles for better usability ([6408eac](https://github.com/siemens/element/commit/6408eac9cc44fe5e377fbecfb8436f682cbee21a)), closes [#2102](https://github.com/siemens/element/issues/2102)
* **split:** restore split part sizes regardless of initial size ([115ff72](https://github.com/siemens/element/commit/115ff723bcd74ed27d315996cabfbfa4ea6ed871))
* **split:** use tertiary ghost icon buttons in headers ([fdef8b6](https://github.com/siemens/element/commit/fdef8b6f940c826467d1b632bfee90ee115c2edf)), closes [#2520](https://github.com/siemens/element/issues/2520)
* **status-bar:** use static text for the toggle button ([91e956a](https://github.com/siemens/element/commit/91e956a6bcb5f84be16adcf42400f25858d36a2d)), closes [#2004](https://github.com/siemens/element/issues/2004)
* **summary-chip:** fix layout ([fbb3d92](https://github.com/siemens/element/commit/fbb3d92087c3f817a646ebe822a9754381c7b067))
* **summary-chip:** make single-digit chips circular ([e16817d](https://github.com/siemens/element/commit/e16817d0999a56f003281057db750f173d837f72))
* **summary-widget:** fix layout ([6a8c6b0](https://github.com/siemens/element/commit/6a8c6b0358d62c16da84a786ffdb9ee37d9a5e71))
* **table:** use correct caption style ([e1736a2](https://github.com/siemens/element/commit/e1736a22a2aee0252f6322dc3517a12855c39b3d))
* **tabs:** ensure first tab is active when no active tab is provided ([d4fe947](https://github.com/siemens/element/commit/d4fe947e89b2d9b8c1fa4e705e82aa5b81759f0d))
* **tabs:** remove tabindex from non-scrollable panels ([ad5552b](https://github.com/siemens/element/commit/ad5552b99744c5678b3afd8dd65251ace7aebbfd))
* **theme:** update page header title size ([fd9622c](https://github.com/siemens/element/commit/fd9622c834edec552754ddfc4f51844cab5ce2ca)), closes [#2498](https://github.com/siemens/element/issues/2498)
* **theme:** update tab visual design ([6857221](https://github.com/siemens/element/commit/6857221bdb770ac3bacd697263209106c6830c07)), closes [#2489](https://github.com/siemens/element/issues/2489)
* **theme:** use relative sizes for table row heights ([e61d01b](https://github.com/siemens/element/commit/e61d01b9f5da5746389e7d6da5c2d828b3ee81d3))
* **toast-notification:** allow passing translation params to constructor function ([b4a9cca](https://github.com/siemens/element/commit/b4a9ccaa8c7a0b6c0ab9ad257ba2744e6155e347))
* **tooltip:** resolve placement when shown ([164c2dd](https://github.com/siemens/element/commit/164c2ddc6766dce3789c7c4ef3d68f9c8b1119e3))
* **tour:** add aria modal ([f42bed9](https://github.com/siemens/element/commit/f42bed9aefd6f4306fbc75474f81cd1d6536ddd1))
* **tour:** calculate arrow position correctly on size change ([f4168c0](https://github.com/siemens/element/commit/f4168c0ef9c9b3ee411d87ac7c654ca2809bfaf5))
* **translate-cli:** avoid shell expansion for glob ([8360c4f](https://github.com/siemens/element/commit/8360c4fe8febc2a99ffe1107545fa3b848df58ed))
* **tree-view:** align items with and without folder state toggle ([15d1cf4](https://github.com/siemens/element/commit/15d1cf42049584107bd10881f159a8a232b9511f)), closes [#2550](https://github.com/siemens/element/issues/2550)
* **ux:** update texts from ux writing review ([b7a5423](https://github.com/siemens/element/commit/b7a5423fefc17cebc6e161fb7ff53e12837de5a4))
* **wizard:** focus next step content ([955f4eb](https://github.com/siemens/element/commit/955f4eb848587ede3967309a36d395baf0549368)), closes [#2346](https://github.com/siemens/element/issues/2346)


### NOTES

* **chat-messages:** In `si-chat-input`, the `actions` input
    is displayed inline again.
    Use `secondaryActions` for menu-only ("+) actions.

* **navigation:** `si-application-header` and `si-navbar-vertical` now use the normal 20px icon size.
* **tabs:** Applications using `si-tabset-legacy` and `si-tab-legacy` can migrate automatically to the current tabs API with:

    ```shell
    ng g @siemens/element-ng:migrate-tabs-legacy
    ```

* **theme:** The default root font size is now configurable when loading the
    Element theme. Pass the value via `$element-root-font-size`, or set it
    to `none` to use the browser default.

    If nothing is provided, the default remains `16px`, so nothing breaks
    and projects can opt in when ready. We recommend switching to `none / initial`
    as soon as possible. Starting with Element v52, `initial` will be the
    default.

    ```scss
    @use '@siemens/element-theme/src/theme' with (
      $element-root-font-size: initial
    );
    ```

    Furthermore, a series of helper classes are provided that can be applied
    to the `<html>` tag to change the root font size:
    - `rfs-none`: use the browser default, regardless of the configured default
    - `rfs-16`: use 16px
    - `rfs-20`: use 20px
    - `rfs-24`: use 24px

    Any other value can be used by setting the CSS variable at the `<html>`
    tag or using a `:root {}` CSS block: `--element-root-font-size`.

* **typography:** Our components now use the Siemens Design Language styles for typography.

    - All headings are consistently sbold style
    - Consistent naming conventions for text styles
    - Font-sizes steps follow a logical 1.2 factor, rounded to even pixel value
    - Line-heights follow font size definitions

    Make sure to use the [page header](https://element.siemens.io/fundamentals/layouts/header/),
    especially the `si-layout-title` on all `h2` to maintain a correct layout.

### BREAKING CHANGES

* **angular:** Angular 22+ is required.
    Follow the Angular update guide to update your app: https://angular.dev/update-guide?v=21.0-22.0

* **angular:** endpoint `@siemens/element-ng/translate` no longer re-exports `@siemens/element-translate-ng/translate`.

    Use `@siemens/element-translate-ng/translate` instead.

    Before:

    ```ts
    import { ... } from '@siemens/element-ng/translate';
    ```

    After:

    ```ts
    import { ... } from '@siemens/element-translate-ng/translate';
    ```

* **angular/aria:** `@angular/aria` is now required peer dependency for `@siemens/element-ng`.
* **application-header:** Removed component `SiHeaderSiemensLogoComponent`. Use `SiHeaderLogoDirective` instead.

    ```html
    <!-- Before -->
    <a si-header-siemens-logo routerLink="/" aria-label="Siemens" class="d-none d-md-flex"></a>

    <!-- After -->
    <a siHeaderLogo routerLink="/" class="d-none d-md-flex"></a>
    ```

* **charts/gauge:** Input `SiChartGaugeComponent.labelFormatter` should no longer be used to format the value, it should be used only to format axis labels. For formatting values, use `SiChartGaugeComponent.valueFormatter` instead.
* **chat-message:** For `si-ai-message` and `si-user-message`, the
    `contentFormatter` input is no longer available. Instead use content projection.
    For markdown content, use the new `si-markdown` component. There's a schematic
    to automatically upgrade.

* **dashboards-ng:** `SiWidgetCatalogComponent.closed` signature changed
    from `output<Omit<WidgetConfig, 'id'> | undefined>` to
    `output<Omit<WidgetConfig, 'id'>[] | undefined>`. In single-select mode
    the array always contains exactly one entry.

    This only affects code that either:
      - subclasses `SiWidgetCatalogComponent` and overrides `closed` or
        calls `this.closed.emit(...)`, or
      - uses `<si-widget-catalog>` directly in a template and subscribes
        to `(closed)`.

    Migration for subclasses:
      - Update overridden output type to
        `Omit<WidgetConfig, 'id'>[] | undefined`.
      - Wrap `emit(config)` calls as `emit([config])`.

    Migration for direct template consumers:

      Before:

    ```
        onClosed(config: Omit<WidgetConfig, 'id'> | undefined) {
          if (config) this.addWidget(config);
        }
    ```

      After:

    ```
        onClosed(configs: Omit<WidgetConfig, 'id'>[] | undefined) {
          configs?.forEach(config => this.addWidget(config));
        }
    ```

* **dashboards-ng:** GridStack `^13` is now required.
* **datatable:** `@siemens/ngx-datatable` 26+ is required.
    Read [their changelog](https://github.com/siemens/ngx-datatable/blob/main/CHANGELOG.md) and update your app.

* **datepicker:** Removed input `SiDatepickerComponent.calenderWeekLabel`. Use `SiDatepickerComponent.calendarWeekLabel` instead.
* **file-uploader:** The `uploadTextFileSelect` input has been removed from
    `SiFileUploaderComponent` and `SiFileDropzoneComponent`.

    The full text now lives in `uploadDropText`, which renders as the button. Remove `uploadTextFileSelect` and move its content into `uploadDropText`.

    Before:

    ```html
    <si-file-uploader
      uploadDropText="Drop files here or"
      uploadTextFileSelect="click to upload"
    />
    ```
    After:

    ```html
    <si-file-uploader uploadDropText="Drop files here or click to upload" />
    ```

* **filtered-search:** `CriterionDefinition.datepickerConfig` type narrowed

    The type of `datepickerConfig` in `CriterionDefinition` (filtered-search) changed from `DatepickerInputConfig` to `Omit<DatepickerInputConfig, 'enableDateRange' | 'enableTwoMonthDateRange'>`.

    The properties `enableDateRange` and `enableTwoMonthDateRange ` are no longer accepted in `datepickerConfig` when used with filtered-search criteria, as they had no effect in that context.

    Migration: Remove any `enableDateRange` and `enableTwoMonthDateRange` properties from your `datepickerConfig` objects passed to `CriterionDefinition`.

* **formly:** The `@siemens/element-ng/formly` entry point is now based on
    ngx-formly v7.1 and exposes the standalone `SiFormlyComponent`. The v6
    implementation moved to `@siemens/element-ng/formly-legacy`. Consumers still on
    ngx-formly v6 must either migrate to v7.1 or change the import path to `@siemens/element-ng/formly-legacy` (`SiFormlyModule`). The legacy package is deprecated and will be removed in a future release.

* **icon:** Removed `provideIconConfig()` provider without replacment.

    Element will now always render SVG icons internally.
    Consumer which provide their own custom icons must use the `icons` property
    of a theme: https://github.com/siemens/element/blob/main/projects/element-ng/theme/si-theme.model.ts#L42.

    As a consequence, overrides of the `.element-*` icon font classes no longer
    affect Element components.

* **icon-status:** Removed component `SiIconStatusComponent`. Use `SiStatusCounterComponent` component instead.
* **list-details:** The default sizing unit of the list split part in
    `si-list-details` when resizing is enabled has changed from `fr` to `px`.

    When resizing is enabled:
    - The list part now defaults to `unit="px"` (initial size of 300px), and the
      details part takes the remaining space (`1fr`).
    - `listWidth` is now interpreted in `listWidthUnit`. With the default
      `listWidthUnit="px"`, numeric values are treated as pixels instead of percentages.
    - `[(listWidth)]` now emits and accepts pixel values instead of percentage
      values.

    To retain the previous relative percentage-based split behavior, explicitly set
    `listWidthUnit="fr"`.

    Static layouts (`disableResizing="true"`) are unaffected and continue to
    interpret `listWidth` as a percentage.

    Before:

    ```html
    <si-list-details [listWidth]="50" />
    ```

    After (retaining previous relative behavior):

    ```html
    <si-list-details
      [listWidth]="50"
      listWidthUnit="fr"
    />
    ```

    After (adopting new fixed-width layout):

    ```html
    <si-list-details [listWidth]="300" />
    ```

* **live-preview:** `SampleModule` and the `modules` configuration are removed.

    Migrate every preview example to a standalone `SampleComponent`, declaring its dependencies in
    the component `imports` and `providers`. Remove the `SampleModule` export and the `modules`
    property from the preview configuration.

* **live-preview:** Built-in dummy routes are removed.

    Declare the routes required by an example in that example's `providers`:

    ```ts
    import { Component } from "@angular/core";
    import { Route } from "@angular/router";
    import { provideExampleRoutes } from "@siemens/live-preview";

    const routes: Route[] = [
      { path: "route1", component: RouteOneComponent },
      { path: "route2", component: RouteTwoComponent }
    ];

    @Component({
      providers: [provideExampleRoutes(routes)]
    })
    export class SampleComponent {}
    ```

    To retain shared fallback routes for examples that do not declare their own, configure
    `defaultRoutes` in `SiLivePreviewModule.forRoot()`:

    ```ts
    import { Route } from "@angular/router";
    import { SiDummyComponent, SiLivePreviewModule } from "@siemens/live-preview";

    const defaultRoutes: Route[] = [
      { path: "route1", component: SiDummyComponent },
      { path: "route2", component: SiDummyComponent }
    ];

    SiLivePreviewModule.forRoot({
      // ...
      defaultRoutes
    });
    ```

* **live-preview:** Built-in Ionic runtime rendering is removed.

    Restore Ionic rendering with a custom `runtimeComponent` that extends
    `SiLivePreviewRuntimeComponent`:

    ```ts
    import { Component, ViewContainerRef, viewChild } from "@angular/core";
    import { IonApp } from "@ionic/angular/standalone";
    import { SiLivePreviewRuntimeComponent } from "@siemens/live-preview";

    @Component({
      imports: [IonApp],
      selector: "app-ionic-preview-runtime",
      template: "<ion-app><ng-container #container /></ion-app>"
    })
    export class IonicPreviewRuntimeComponent extends SiLivePreviewRuntimeComponent {
      readonly container = viewChild.required("container", { read: ViewContainerRef });
    }
    ```

    Configure it with `runtimeComponent: IonicPreviewRuntimeComponent`. The base class renders the
    example into `container` and preserves route, ready, and error handling.

* **live-preview:** The live-preview components were migrated to signal inputs.
* **loading-spinner:** Removed `LOADING_SPINNER_BLOCKING` and `LOADING_SPINNER_OVERLAY`
    injection tokens. Use the corresponding inputs of `si-loading-spinner` instead.

* **main-detail-container:** The default sizing unit of the main split part in
    `si-main-detail-container` when `resizableParts` is enabled has changed from `fr`
    to `px`.

    When `resizableParts` is enabled:
    - The main part now defaults to `unit="px"` (initial size of `minMainSize`,
      default 300px), and the detail part takes the remaining space (`1fr`).
    - `mainContainerWidth` is now interpreted in `mainContainerWidthUnit`. With the default
      `mainContainerWidthUnit="px"`, numeric values are treated as pixels instead of percentages.
    - `[(mainContainerWidth)]` and `(mainContainerWidthChange)` now emit and accept
      pixel values instead of percentage values.
    - When adopting the new `px` default, main-part sizes saved via `stateId` with
      `fr` are not restored on the first load after upgrading because the persisted
      unit no longer matches. Keeping `mainContainerWidthUnit="fr"` preserves
      compatible saved splitter positions.

    To retain the previous relative percentage-based split behavior, explicitly set
    `mainContainerWidthUnit="fr"`.

    Static layouts (`resizableParts="false"`) are unaffected and continue to
    interpret `mainContainerWidth` as a percentage.

    Before:

    ```html
    <!-- Main part was 40% width, detail was 60% -->
    <si-main-detail-container
      resizableParts
      [mainContainerWidth]="40"
      [(detailsActive)]="detailsActive"
    >
      <div slot="mainData">...</div>
      <div slot="details">...</div>
    </si-main-detail-container>
    ```

    After (retaining previous relative behavior):

    ```html
    <!-- Set mainContainerWidthUnit="fr" to retain fractional/percentage sizing -->
    <si-main-detail-container
      resizableParts
      mainContainerWidthUnit="fr"
      [mainContainerWidth]="40"
      [(detailsActive)]="detailsActive"
    >
      <div slot="mainData">...</div>
      <div slot="details">...</div>
    </si-main-detail-container>
    ```

    After (adopting new fixed-width layout):
    ```html
    <!-- Main part is fixed pixel width (e.g. 360px), detail expands with remaining space -->
    <si-main-detail-container
      resizableParts
      [mainContainerWidth]="360"
      [(detailsActive)]="detailsActive"
    >
      <div slot="mainData">...</div>
      <div slot="details">...</div>
    </si-main-detail-container>
    ```

* **map-styles:** `@siemens/maps-ng` now requires `@siemens/map-styles` as
    a peer dependency.

    Consumers upgrading `@siemens/maps-ng` must also add
    `@siemens/map-styles` to their project dependencies.

* **maps:** Removed constant `DEFAULT_FIT_PADDING` without any replacement.
* **maps:** Removed extraProps property handling in map feature points

    The `extraProps` property was never part of the official `MapPoint` interface and is no longer supported. Use `extraProperties` instead:

    Before:

    ```ts
    const point: MapPoint = {
      // ... other properties
      extraProps: {
        label: 'Custom Label',
        value: 'Custom Value'
      }
    };
    ```

    After:

    ```ts
    const point: MapPoint = {
      // ... other properties
      extraProperties: {
        label: 'Custom Label',
        value: 'Custom Value'
      }
    };
    ```

* **maps:** Removed input `SiMapComponent.moreText`. Use `SiMapTooltipComponent.moreText` instead.

    Example:
    ```html
    <si-map ...><si-map-tooltip [moreText]="'KEY_MORE'" /></si-map>
    ```

* **markdown-renderer:** si-markdown-renderer and getMarkdownRenderer have been
    removed in favor of the new si-markdown component. There's a schematic
    to replace the component.

* **resize-observer:** Removed method `ResizeObserverService._checkAll`. For testing purposes use the resize observer mock:

     ```ts
      beforeEach(() => mockResizeObserver());
      afterEach(() => restoreResizeObserver());
      it('should trigger resize', () => {
          // For all observed elements
          MockResizeObserver.triggerResize({});
          // For specific HTML element
          MockResizeObserver.triggerResize({ target: myElement });
     });
    ```

* **search-bar:** removed the `tabbable` input of `si-search-bar`

    Removed the `tabbable` input without any replacement.
    Remove the input from your templates:

    ```html
    <!-- before -->
    <si-search-bar [tabbable]="false" />

    <!-- after -->
    <si-search-bar />
    ```

    The `migration-v51` schematic removes the input automatically.

* **select:** When using `si-select` withouth `.form-control`
    the classes `.btn .btn-ghost` must be applied to keep a similar appreance.

* **sort-bar:** Removed component `SiSortBarComponent` without any replacement.
* **split:** Rename `si-split-part` replaced `collapseDirection` with `collapsible`.

    Migrate `CollapseTo` values:
    - `start` -> `to-start`
    - `end` -> `to-end`

    Before:

    ```html
    <si-split-part collapseDirection="start" />
    ```
    After:

    ```html
    <si-split-part collapsible="to-start" />
    ```

* **split:** si-split and si-split-part inputs were migrated to signal inputs
* **split:** The `scale` input and exported `Scale` type have been removed from `si-split-part`.

    Use `unit="fr"` for split parts that scale with the available space and
    `unit="px"` for split parts that keep a fixed size.

    Before:

    ```html
    <si-split>
      <si-split-part scale="auto">
        Flexible content
      </si-split-part>
      <si-split-part scale="none">
        Fixed content
      </si-split-part>
    </si-split>
    ```

    After:

    ```html
    <si-split>
      <si-split-part size="1" unit="fr">
        Flexible content
      </si-split-part>
      <si-split-part size="240" unit="px">
        Fixed content
      </si-split-part>
    </si-split>
    ```

    Replace typed Scale values with SplitUnit, mapping 'auto' to 'fr'
    and 'none' to 'px'.

* **split:** The `showCollapseButton` input on si-split-part has been removed.

    The collapse button will now be rendered when the `collapsible` input is provided.

    Before:

    ```html
    <si-split>
      <si-split-part showCollapseButton="false" ... />
      <si-split-part showCollapseButton="true" ... />
    </si-split>
    ```

    After:

    ```html
    <si-split>
      <!-- The collapse button won't be rendered when the collapsible input is not provided -->
      <si-split-part ... />
      <!-- The collapse button will be rendered when the collapsible input is provided -->
      <si-split-part collapsible="to-start" ... />
    </si-split>
    ```

* **split:** The relative sizes of split parts are now configured on
    each `si-split-part` via the required `size` and `unit`
    input (`'px' | 'fr'`), instead of the `sizes` array on
    `si-split`.

    The `sizes` input on `SiSplitComponent` has been removed and
    `SiSplitPartComponent.size` is now required.
    The `unit` input on `SiSplitPartComponent` is now required.

    - Remove `SiSplitComponent.sizes` input.
    - Add `SiSplitPartComponent.unit` input (`'px' | 'fr'`).
    - Make `SiSplitPartComponent.size` required.

    Migration: move the relative sizes from `[sizes]` on `si-split` onto the
    `size`/`unit` inputs of each `si-split-part`.

    Before:

    ```html
    <si-split [sizes]="[20, 60, 20]">
      <si-split-part>Left</si-split-part>
      <si-split-part>Center</si-split-part>
      <si-split-part>Right</si-split-part>
    </si-split>
    ```
    After:
    ```html
    <si-split>
      <si-split-part size="20" unit="fr">Left</si-split-part>
      <si-split-part size="60" unit="fr">Center</si-split-part>
      <si-split-part size="20" unit="fr">Right</si-split-part>
    </si-split>
    ```
    Fixed pixel sizes are now expressed directly on the part:

    ```html
    <si-split>
      <si-split-part size="200" unit="px">Fixed 200px</si-split-part>
      <si-split-part size="1" unit="fr">Remaining space</si-split-part>
    </si-split>
    ```

* **status-bar:** Changed the accessibility text inputs of `si-status-bar`

    The `expandButtonText` and `collapseButtonText` inputs were removed and
    replaced by a single `toggleButtonText` input. Update usages that set these
    inputs to use toggleButtonText instead. The associated translation keys
    `SI_STATUS_BAR.EXPAND` and `SI_STATUS_BAR.COLLAPSE` were replaced by
    `SI_STATUS_BAR.TOGGLE`.

* **theme:** All `.si-*` typography utility classes were adapted to match the new typography system. Replace the following matches with their new counterparts:

    - Instead of `.si-h1-black`, use `.si-h1-bold` instead.
    - Instead of `.si-title-1-bold`, use `.si-h4-bold` instead.
    - Instead of `.si-title-1`, use `.si-h4` instead.
    - Instead of `.si-title-2-bold`, use `.si-h5-bold` instead.
    - Instead of `.si-title-2`, use `.si-h5` instead.
    - Instead of `.si-body-1`, use `.si-body-lg` instead.
    - Instead of `.si-body-2`, use `.si-body` instead.
    - Instead of `.si-display-1`, use `.si-display-xl` instead.
    - Instead of `.si-display-2`, use `.si-display-lg` instead.
    - Instead of `.si-display-3`, use `.si-display-bold` instead.
    - Instead of `.si-display-4`, use `.si-display` instead.

* **theme:** All `$si-font-size-*`, `$si-line-height-*`, and `$si-font-weight-*`
    variables were adapted to match the new typography system. Replace the following
    matches with their new counterparts:

    - Instead of `$si-*-h1-black`, use `$si-*-h1-bold` instead.
    - Instead of `$si-*-title-1-bold`, use `$si-*-h4-bold` instead.
    - Instead of `$si-*-title-1`, use `$si-*-h4` instead.
    - Instead of `$si-*-title-2-bold`, use `$si-*-h5-bold` instead.
    - Instead of `$si-*-title-2`, use `$si-*-h5` instead.
    - Instead of `$si-*-body-1`, use `$si-*-body-lg` instead.
    - Instead of `$si-*-body-2`, use `$si-*-body` instead.
    - Instead of `$si-*-caption-1`, use `$si-*-caption` instead.
    - Instead of `$si-*-display-1`, use `$si-*-display-xl` instead.
    - Instead of `$si-*-display-2`, use `$si-*-display-lg` instead.
    - Instead of `$si-*-display-3`, use `$si-*-display-bold` instead.
    - Instead of `$si-*-display-4`, use `$si-*-display` instead.

* **theme:** Removed css property `--si-feedback-icon-offset`. Use `--si-feedback-icon-size` instead.
* **theme:** Replace the CSS class `text-primary` with `text-accent` to preserve the previous color.

    The legacy `text-primary` selector conflicts with the new system token `text-primary` utility and cannot be retained.
    Applications using `text-primary` must update templates or styles before upgrading.

* **theme:** The .btn-ghost class now uses the primary ghost style instead of the tertiary style.
    To maintain the current behavior in your application:
    - rename: `.btn-ghost` to `.btn-tertiary-ghost`
    - rename: `.btn-primary-ghost` to `.btn-ghost`

    In the past, only `.btn-ghost` existed which was style wise
    appearing like a tertiary button.
    In order to support the full button style features we introduced
    a temporary `.btn-primary-ghost` class.
    Now the ghost buttons are aligned.

* **theme:** The spacers in `$spacers` are now derived from CSS
    variables. This means they cannot be used in simple math expressions
    like before but require a `calc()` operation.

* **theme:** there's new spacers, changing spacer-10 and spacer-11.

    - spacer-10 needs to be replaced with spacer-13
    - spacer-11 needs to be replaced with spacer-14

    This also affect margin/padding helpers, e.g. `mt-10` becomes `mt-13`, etc.
    There's a schematic provided to automatically update these.

* **translate:** `@ngx-translate/core@16` is no longer supported. Please update to `@ngx-translate/core@18`.

### DEPRECATIONS

* **application-header:** `SiLaunchpadFactoryComponent.showLessAppsText` input is deprecated and no longer used.
    `SiLaunchpadFactoryComponent.showMoreAppsText` is always displayed, independent of the state.

* **dashboards:** `widgetCatalog` property of `SiWidgetCatalogComponent` is deprecated, use the signal based `widgetList` property instead.
* **dashboards-ng:** `SiWidgetCatalogComponent.selected` is deprecated in favor
    of `selectedWidgets` and `hasSelection`. The old property only ever
    holds the first selected widget and is not updated in multi-select
    mode. It will be removed in one of the next major releases. Only
    relevant if you extend `SiWidgetCatalogComponent`.

* **datatable:** import datatable config from ngx-datatable

    Deprecated `NgxDatatableConfig` and `INgxDatatableConfig` exports from `@siemens/element-ng/datatable`. Import `NgxDatatableConfig` from `@siemens/ngx-datatable` instead.

* **formly:** The `@siemens/element-ng/formly-legacy` entry point (`SiFormlyModule`, `SiFormlyComponent`) is deprecated and will be removed in a future release.
    Migrate to the standalone `SiFormlyComponent` from `@siemens/element-ng/formly` which is based on ngx-formly v7.

    Before (v6 — `@siemens/element-ng/formly-legacy`):

    ```ts
    import { SiFormlyModule } from '@siemens/element-ng/formly-legacy';

    @NgModule({
      imports: [SiFormlyModule.forRoot()]
    })
    export class AppModule {}
    ```

    After (v7.1 — @siemens/element-ng/formly):

    ```ts
    import { SiFormlyComponent } from '@siemens/element-ng/formly';

    @Component({
      imports: [SiFormlyComponent]
    })
    export class MyComponent {}
    ```

* **forms:** `si-form-container` should no longer be used.

    When providing a form wide error mapper, use the `provideFormValidationErrorMapper`.
    ```ts
    import { provideFormValidationErrorMapper } from '@siemens/element-ng/forms'

    @Component({
      template: `<form>...</form>`
      providers: [provideFormValidationErrorMapper({
        'name.required': 'CUSTOM_REQUIRED_ERROR'
      })]
    })
    class MyFormComponent {}
    ```

    When using the column layout, use the `form-col-layout` classes.

    ```html
    <!-- Responsive column layout -->
    <form class="responsive-form-col-layout">...</form>
    <!-- Always column layout -->
    <form class="form-col-layout">...</form>
    ```

    For a custom breakpoint use the SCSS mixin:

    ```scss
    @use '@siemens/element-theme/src/styles/bootstrap/mixins/form-layout';

    // Custom responsive breakpoint
    .custom-form-col-layout {
      // Above 400px the column layout is used
      @include form-layout.responsive-form-col-layout(400px);
    }
    ```

* **native-charts-ng:** `SiNativeChartsNgModule` is deprecated, import individual components instead. Separate entry points are available for each component, allowing applications to import components from specific entry points.
* **theme:** Legacy Bootstrap shadow variables and utilities, elevation APIs, and box shadow color custom properties have been deprecated.

    Replace deprecated APIs as follows:

    - .shadow -> .shadow-2
    - .shadow-sm -> .shadow-1
    - .shadow-lg -> .shadow-3
    - $box-shadow -> $si-sys-effects-shadow-2
    - $box-shadow-sm -> $si-sys-effects-shadow-1
    - $box-shadow-lg -> $si-sys-effects-shadow-3
    - $box-shadow-inset -> no replacement
    - $input-box-shadow -> no replacement
    - $popover-box-shadow -> $si-sys-effects-shadow-3
    - $modal-content-box-shadow-xs -> $si-sys-effects-shadow-3
    - $modal-content-box-shadow-sm-up -> $si-sys-effects-shadow-2
    - $thumbnail-box-shadow -> $si-sys-effects-shadow-1
    - .elevation-none -> .shadow-none
    - .elevation-[1-4] -> .shadow-[1-4]
    - $element-elevation-[1-4] -> $si-sys-effects-shadow-[1-4]
    - $element-elevation-inset-[1-4] -> no replacement
    - --element-box-shadow-color-[1-2] -> no replacement

* **theme:** Legacy color utilities are deprecated in favor of system token utility classes.

    The following legacy utilities remain available during the deprecation period.
    Replace them with system token utility classes.
    Run the Element update schematic to migrate supported classes in Angular templates.

    | Deprecated utility | Replacement |
    | --- | --- |
    | bg-primary | background-accent |
    | bg-secondary | background-neutral |
    | bg-tertiary | background-4 |
    | bg-success | background-success |
    | bg-info | background-information |
    | bg-warning | background-warning |
    | bg-danger | background-danger |
    | bg-base-0 | background-0 |
    | bg-base-1 | background-1 |
    | bg-base-2 | background-2 |
    | bg-base-3 | background-3 |
    | bg-base-4 | background-4 |
    | bg-base-info | background-information-subtle |
    | bg-base-success | background-success-subtle |
    | bg-base-caution | background-caution-subtle |
    | bg-base-warning | background-warning-subtle |
    | bg-base-danger | background-danger-subtle |
    | bg-base-critical | background-critical-subtle |
    | text-body | text-primary |
    | text-tertiary | text-disabled |
    | text-muted | text-disabled |
    | text-info | text-information |

* **theme:** The list group styles are deprecated, use the Element list (`.list` / `.list-item`) instead. The list group is only a bordered container and has no notion of the list anatomy, so migrating means restructuring the markup, it is not a plain class rename.

    | Deprecated | Replacement |
    | --- | --- |
    | `.list-group` | `.list`, optionally with `.list-divider`, `.list-filled` or `.list-outline` |
    | `.list-group-item` | `.list-item`, wrap the content in slot classes such as `.list-item-title` and `.list-item-description` |
    | `.list-group-item-action` | `.list-item.list-item-action` on a `<button>` or `<a>` |
    | `.list-group-flush` | `.list.list-divider` to preserve dividers; otherwise `.list`, which has no outer border |
    | `.list-group-md`, `.list-group-lg` | No replacement, the height of a list item follows its content |
    | `.list-group-horizontal*` | No replacement, use flex or grid utilities |
    | `.list-group-numbered` | No replacement, use an ordered list with a custom counter because `.list-item` removes list markers |
    | `.list-group-item-secondary`, `.list-group-item-success`, `.list-group-item-warning`, `.list-group-item-caution`, `.list-group-item-danger`, `.list-group-item-info` | No replacement, use background and text utilities, or a list item indicator |
    | `.list-header` | No replacement, use a heading element |
    | `$list-group-*` Sass variables | No replacement |

    Before:

        <ul class="list-group">
          <li class="list-group-item">Item</li>
        </ul>

    After:

        <ul class="list">
          <li class="list-item">
            <span class="list-item-title">Item</span>
          </li>
        </ul>

    Choose the list style according to the application context. See the "Choosing the right style" section in the list documentation for the appropriate migration guidance.

    The deprecated styles remain available and there is no removal planned at this point, so applications can keep using them. They will not receive further design updates and may be removed in a future major version. See the list documentation for the full migration guide.

* **typography:** The former bold and caption typography styles have been replaced.

    The following typography utilities and Sass variables are deprecated. Replace them as follows:

    - `.si-h1-bold` -> `.si-h1`
    - `.si-h4-bold` -> `.si-h4`
    - `.si-caption` -> `.si-body-sm`
    - `.si-display-bold` -> `.si-display-lg-sbold`
    - `$si-(font-size|line-height|font-weight)-h1-bold` -> `$si-(font-size|line-height|font-weight)-h1`
    - `$si-(font-size|line-height|font-weight)-h4-bold` -> `$si-(font-size|line-height|font-weight)-h4`
    - `$si-(font-size|line-height|font-weight)-body-lg-bold` -> `$si-(font-size|line-height|font-weight)-body-lg-sbold`
    - `$si-(font-size|line-height|font-weight)-caption` -> `$si-(font-size|line-height|font-weight)-body-sm`
    - `$si-(font-size|line-height|font-weight)-display-bold` -> `$si-(font-size|line-height|font-weight)-display-lg-sbold`

# [49.13.0](https://github.com/siemens/element/compare/v49.12.0...v49.13.0) (2026-07-02)


### Features

* add sequential color tokens avocado, blue, royal blue, and yellow ([86f911a](https://github.com/siemens/element/commit/86f911a4bea537700bcea4b8a310f576fecff907))
* **application-header:** show tooltip on icon-only header items ([39a0ae5](https://github.com/siemens/element/commit/39a0ae5493622e2f707c57e75623c9d4d7bddbb3))
* **tabs:** show tooltip in icon mode ([bdf3a77](https://github.com/siemens/element/commit/bdf3a778b8e96d564a7e0c6e96a973d8b6152d87))


### Bug Fixes

* **header-dropdown:** expose aria-pressed on checked dropdown items ([30b84f7](https://github.com/siemens/element/commit/30b84f73a5be95dfbd46dea4faac629bba12ffcc)), closes [#2153](https://github.com/siemens/element/issues/2153)
* **header-dropdown:** expose role and aria-haspopup based on overlay mode ([999a8fd](https://github.com/siemens/element/commit/999a8fde30a2d2453a0680bd141782361c13ce06)), closes [#2153](https://github.com/siemens/element/issues/2153)
* **ip-input:** allow IPv6 unspecified address ([b200ce2](https://github.com/siemens/element/commit/b200ce288d15f0a749ed45f3e6ea303b59cff914)), closes [#2183](https://github.com/siemens/element/issues/2183)
* **live-preview:** preserve NgModule scope when recompiling edited examples ([f1b59ca](https://github.com/siemens/element/commit/f1b59ca160168e85880aee9fce0a948dd9c87333))
* **live-preview:** skip stackblitz source fetch when no example is set ([dbba53e](https://github.com/siemens/element/commit/dbba53e71456e30ca2fff45ca0b2047496735d3d))
* **phone-number:** emit valueChange together with form control update ([b78ab82](https://github.com/siemens/element/commit/b78ab8291fdd5ab02378f7e8a6f73d3b25f87bc8))
* **phone-number:** make country dropdown grow if needed ([324823c](https://github.com/siemens/element/commit/324823cf4e98f171aad9eab912d40153944d729a))
* restore flex-grow-1 wrapper for main-detail-container layout ([1d2da3b](https://github.com/siemens/element/commit/1d2da3b9249cc23eae89a42ccbfd8a4e42f7a5b1))
* **tooltip:** reposition overlay when content changes dynamically ([b370c1b](https://github.com/siemens/element/commit/b370c1b26d5f006121c3baf05f9f593e8d3998f9)), closes [#2219](https://github.com/siemens/element/issues/2219)
* **tree-view:** fix ExpressionChangedAfterItHasBeenCheckedError ([663041e](https://github.com/siemens/element/commit/663041e0934dc7cbf1cb25e97259603711e8643d)), closes [#2227](https://github.com/siemens/element/issues/2227)


### DEPRECATIONS

* **dashboards:** The `SimplDashboardsNgModule` should no longer be used. Use
    `SiDashboardsNgModule` instead. The `Simpl` prefix is deprecated and will be
    removed in v51.

# [49.12.0](https://github.com/siemens/element/compare/v49.11.0...v49.12.0) (2026-06-23)


### Features

* **angular:** add support for Angular 22 ([cef398a](https://github.com/siemens/element/commit/cef398ac358d66d992b21fb8a4ce50bff5bfa462))
* **carousel:** add carousel component ([0a3f82f](https://github.com/siemens/element/commit/0a3f82f13205ec7cf52cce282b06887bd4c04478))
* **dashboards:** provide widget renderer component ([e051240](https://github.com/siemens/element/commit/e05124026bc2bdd1e6377e9919ec5d18215874f1))
* **date-range-filter:** add space key support for preset list items ([fa24c27](https://github.com/siemens/element/commit/fa24c27de7130c536fa844f82566076b6b2e28d7))


### Bug Fixes

* **chat-messages:** use base-input background in focus state ([e6d566e](https://github.com/siemens/element/commit/e6d566e21303aa368d1d56db9d682974d9dd04a2)), closes [#2176](https://github.com/siemens/element/issues/2176)
* **empty-state:** render heading as styled span instead of h3 ([3285d00](https://github.com/siemens/element/commit/3285d0000fd1d968a8e362f4806fdf63ff311e95)), closes [#2174](https://github.com/siemens/element/issues/2174)
* **file-uploader:** use button for click to upload trigger ([711ce15](https://github.com/siemens/element/commit/711ce155e8370289df72f8153e7353f2d8c4b706)), closes [#2173](https://github.com/siemens/element/issues/2173)
* **pagination:** handle page size zero ([bb18fda](https://github.com/siemens/element/commit/bb18fdaccbc7f538cd6632c343aae7fe26994876))
* **pills-input:** trim whitespaces when entering a separated list ([91fb65d](https://github.com/siemens/element/commit/91fb65dd63cc5b9169a83749ffff34111cc45aa2))

# [49.11.0](https://github.com/siemens/element/compare/v49.10.0...v49.11.0) (2026-06-17)


### Features

* **about:** add translatable logoAlt input to SiAboutComponent ([11f6747](https://github.com/siemens/element/commit/11f67475e815059b836931d72a86eb8439355d30))
* **dashboards-ng:** add keyboard support for moving and resizing widgets ([dbe8b32](https://github.com/siemens/element/commit/dbe8b32e2c3072b2d3e55025aa5c4a19025ee99c))
* **navbar-vertical-next:** add inline collapse mode ([255c7d3](https://github.com/siemens/element/commit/255c7d30745fbb525ca70879b768b7ba784dbf22)), closes [#1945](https://github.com/siemens/element/issues/1945)


### Bug Fixes

* **application-header:** declare launchpad as `role="dialog"` ([e94135b](https://github.com/siemens/element/commit/e94135bcbe2263f67a8e60cab3ca892e41ee400c)), closes [#2152](https://github.com/siemens/element/issues/2152)
* **datatable:** no hover and min inline size on summary row with templates ([deb539d](https://github.com/siemens/element/commit/deb539d2f3d2366ee7e01372b100f6bdaf26422e))
* **date-range-filter:** show a label instead of ? when range is not defined ([2903cec](https://github.com/siemens/element/commit/2903cec2a54861e04cb617e002e64b95e2410d0b))
* **datepicker:** keep AM/PM input visible after re-enabling time ([c89dd98](https://github.com/siemens/element/commit/c89dd98376f78c68c1d76a5c8d4faca0d4b61753))
* **drag-drop:** support cdkDropListHasAnchor placeholder styling ([fbb121b](https://github.com/siemens/element/commit/fbb121b4830f992898cb9e8f3cc53927a42104b9))
* **filtered-search:** prevent free-text input from collapsing with multiple criteria ([acc6be5](https://github.com/siemens/element/commit/acc6be5ce775a7cebe2441025fe108f9ec4d32b0))
* **form:** correct misleading validation messages for date/time bounds ([8f7f481](https://github.com/siemens/element/commit/8f7f4815eb4146efd47f8703e81d669c6b2589c6))
* **forms:** maintain hover/focus state with sibling form-control-actions ([5bfaff9](https://github.com/siemens/element/commit/5bfaff9dd98ea12a329f7fd3073a5944e39701fb))
* **landing-page:** remove footer only scrolling ([d538b4b](https://github.com/siemens/element/commit/d538b4b7bf551214234f155082554010bb179b76)), closes [#2151](https://github.com/siemens/element/issues/2151)
* **navbar-vertical:** dynamically update group content when data changes ([26fb653](https://github.com/siemens/element/commit/26fb653f30af856e75bbed02d369714992b0bd03))
* **si-map-tooltip:** replace three dots with ellipsis character ([b101c6e](https://github.com/siemens/element/commit/b101c6e1ea7a85b9a2b8118e554c719cc7229496))
* **theme:** make .btn-close always round ([37bda5d](https://github.com/siemens/element/commit/37bda5d63d052442b8a95c30c6693eca95005cfa))

# [49.10.0](https://github.com/siemens/element/compare/v49.9.0...v49.10.0) (2026-06-02)


### Features

* **chat-messages:** update components to latest design specs ([364fe8e](https://github.com/siemens/element/commit/364fe8e79d9027b4cb60ef7a542e1ccf50983d17))
* **dashboard:** add weather widget ([d1e8281](https://github.com/siemens/element/commit/d1e828149d7c4955aaf993e816f71d2087081aab))
* **navbar-vertical-next:** add inline collapse mode ([349c889](https://github.com/siemens/element/commit/349c88964e156025d93c988d9f8a549c5510c4b8)), closes [#1945](https://github.com/siemens/element/issues/1945)


### Bug Fixes

* **color-picker:** pass color as interpolation param to aria-label translation ([95424a2](https://github.com/siemens/element/commit/95424a23fc9ec4967c6c62a5c8c4c42575967805))
* **dashboard:** respect showLoadingIndicator input when auto-loading is disabled ([1e855e4](https://github.com/siemens/element/commit/1e855e4ad5f22fadea8e103317ca252348834833))
* **navbar-vertical-next:** make flyout sub-item styling consistent in all flyout modes ([27ffa33](https://github.com/siemens/element/commit/27ffa3320c50e485c186acf4aa00c149b580d773))

# [49.9.0](https://github.com/siemens/element/compare/v49.8.0...v49.9.0) (2026-05-20)


### Features

* **breadcrumb-router:** make ariaLabel type TranslatableString ([9cb6f87](https://github.com/siemens/element/commit/9cb6f874443b8a9150e8192a9b46d5595a2f065d))
* **navbar-vertical-next:** add alwaysFlyout mode for groups ([d627796](https://github.com/siemens/element/commit/d627796a36dced43175f3da6e547aeeeaf4b5419)), closes [#1944](https://github.com/siemens/element/issues/1944)
* **select:** support constructions of custom select ([f1279ba](https://github.com/siemens/element/commit/f1279ba4f9629db7cafa86ba69b92a9f271c0c9f)), closes [#1840](https://github.com/siemens/element/issues/1840)


### Bug Fixes

* **dashboard:** correct heading input type to TranslatableString ([e34a867](https://github.com/siemens/element/commit/e34a867c54cb3042e024cfb831f98bf28c473da1))
* **navbar-vertical:** prevent initial animation ([af31e36](https://github.com/siemens/element/commit/af31e3674ae577af48d9392553dcfeb77550036b))
* **side-panel:** fix position of legacy status action dot with increased RFS ([720c733](https://github.com/siemens/element/commit/720c73328d1fa510fabe1d865f94c91b169bafde))
* **theme:** ensure the input line-height is consistent between browsers ([1336e45](https://github.com/siemens/element/commit/1336e45bb5c59431c4336197475fa89471e68355)), closes [#2031](https://github.com/siemens/element/issues/2031)
* **theme:** make .badge-text center aligned ([33764a1](https://github.com/siemens/element/commit/33764a1a333656f88b6ac53eb8a427799f830c2a))

# [49.8.0](https://github.com/siemens/element/compare/v49.7.0...v49.8.0) (2026-05-08)


### Features

* **ag-grid:** update sorting icons ([0909157](https://github.com/siemens/element/commit/09091570294c3e3cd7ce0ea9f279f677dd60b1a5)), closes [#2009](https://github.com/siemens/element/issues/2009)
* **dashboards-ng:** add translation support for widget name, description, and heading ([eb3e07b](https://github.com/siemens/element/commit/eb3e07b28e1138230311d91198baabba05ebb903))
* **file-uploader:** show max file size in error message for exceeded file size ([9642f3e](https://github.com/siemens/element/commit/9642f3e7bbd0db6f88df5fff637ce195d98be7b7)), closes [#2008](https://github.com/siemens/element/issues/2008)
* **form-control:** introduce `.form-control-actions` wrapper ([436c998](https://github.com/siemens/element/commit/436c99893568f359be0d728b070864c22965f7a0))
* **popover:** add `scrollStrategy` input ([d642809](https://github.com/siemens/element/commit/d64280946b1036e7c5c196dfadef973e81f8c7b8))
* **search-bar:** add maxlength input to limit search input length ([6d42511](https://github.com/siemens/element/commit/6d425115b9c7e26f065cb88884e4ddeb9fcceed2))
* **tooltip:** add `scrollStrategy` input ([fac50c9](https://github.com/siemens/element/commit/fac50c9a1a6af166f6c9210a51e6d8c612a69113))


### Bug Fixes

* **a11y:** add space key activation for summary chip and widget ([3c9bb11](https://github.com/siemens/element/commit/3c9bb11fd188a08a37ff72b2032097e94fe5b306))
* **datepicker:** remove focus ring on date-range input when calendar ([50ddddb](https://github.com/siemens/element/commit/50ddddbacb5bcc3eefaab98eba3caafa676eefdd))
* **datepicker:** use correct spacing between calendar button and ([3d08006](https://github.com/siemens/element/commit/3d0800601971ca14602758ba9caa9045ecbe0dfe))
* **filtered-search:** emit event when search text is cleared ([630cf29](https://github.com/siemens/element/commit/630cf29e5c78297b8adaa6f7e64527d7fb9c3b3b)), closes [#1980](https://github.com/siemens/element/issues/1980)
* **filtered-search:** focus ring not visible in case of empty option value ([1c2a627](https://github.com/siemens/element/commit/1c2a62734cfdb4596ca07f75dc7fc818f809ec09))
* **forms:** invalid controls should always have a red border ([7649734](https://github.com/siemens/element/commit/7649734a7910961f4b999090bcef4f9e7191e0f4))
* **navbar-primary:** align translation defaults with launchpad ([46c727b](https://github.com/siemens/element/commit/46c727b48ef164d5a00c229bcd22eb87eb204f8a))
* **navbar-vertical-next:** replace expand/collapse button texts with single toggleButtonText ([18d9d04](https://github.com/siemens/element/commit/18d9d04e8ff9d11e9383a99661f41f085fb5e990)), closes [#2003](https://github.com/siemens/element/issues/2003)
* **number-input:** use correct spacing icons ([60bc1c1](https://github.com/siemens/element/commit/60bc1c1f613b54f78b7fb6325ed6196b890de1a6))
* **select:** align position of dropdown arrow ([e27d7eb](https://github.com/siemens/element/commit/e27d7eb033423f93bab723104bccbe3ca48f4071))
* **status-bar:** a11y fix for collapse button ([d465032](https://github.com/siemens/element/commit/d46503279d972e88020f7c3150874ebb1460d899))

# [49.7.0](https://github.com/siemens/element/compare/v49.6.0...v49.7.0) (2026-04-28)


### Features

* **ag-grid:** support version v35 ([e5e5ea1](https://github.com/siemens/element/commit/e5e5ea1cfc48ab5be8a47e86661fdfdfa59588a2))
* **forms:** align input colors with guidelines ([4e2704f](https://github.com/siemens/element/commit/4e2704f3d524d6cbb3c6fdb1e0fea086be85212c))
* **live-preview:** allow overriding root font size ([b4281a7](https://github.com/siemens/element/commit/b4281a78a6b66ec0513dfacd475a40210efb4b36))
* **modal:** migrate .modal to use CSS starting-style instead of using timers ([a9f2d08](https://github.com/siemens/element/commit/a9f2d08166de3149574cd729d21bb45b76a35908))
* **navbar-vertical-next:** add footer items support via si-navbar-vertical-next-footer-items ([ba5b62f](https://github.com/siemens/element/commit/ba5b62fb1e24175375a706e4ed11170d154f96fd))
* **side-panel:** improve accessibility ([e6dd452](https://github.com/siemens/element/commit/e6dd452fe902e1d937dd169485bcd284efe994c2))


### Bug Fixes

* **about:** remove additional border and margin around pre tag ([999229c](https://github.com/siemens/element/commit/999229c457fbdb802bebc6ccbfc5eaac51d6864a))
* **buttons:** keep label and icon size consistent across button sizes ([5aca798](https://github.com/siemens/element/commit/5aca7986d48bbe53bb94d041f272c71be6009db3))
* **charts/gauge:** remove minvalue workaround ([2b673cd](https://github.com/siemens/element/commit/2b673cd854b38c52692a8a04baf9d72b7c0138dc))
* **charts:** retain grid config on theme change ([e91f41c](https://github.com/siemens/element/commit/e91f41cf3ab4eb185d4b723b0c2592f2a00d016a))
* **dashboard-card:** display subHeading ([9877b8b](https://github.com/siemens/element/commit/9877b8b6e7f4bae2d7e0fbe5599198062f17d363)), closes [#1874](https://github.com/siemens/element/issues/1874)
* **dashboards-ng:** align catalog list styles with UX guidelines ([ca79c3e](https://github.com/siemens/element/commit/ca79c3ec14283d1db4eff65c485741e008280da1))
* **dashboards-ng:** do not clip focus-ring in footer ([d420a52](https://github.com/siemens/element/commit/d420a52f76e03f47a1f0cafa3ba0e42fca77b0bb))
* **dashboards-ng:** preserve auto-positioned widget layout on cancel ([841a990](https://github.com/siemens/element/commit/841a990115699330117c4c268a4d93c94490ad71))
* **date-range-filter:** fix range selection, display message when incomplete ([c081396](https://github.com/siemens/element/commit/c08139677dcd43e8930659817cc889063509a5df))
* **datepicker:** correct offset of calendar icon ([a7b6d98](https://github.com/siemens/element/commit/a7b6d98468b729146a537954f8bb4928d865592e))
* **datepicker:** correctly classify noon as PM in si-timepicker meridian detection ([91263f0](https://github.com/siemens/element/commit/91263f0b18a51dfb9c2476062bcc464fe9057fd6)), closes [#1886](https://github.com/siemens/element/issues/1886)
* **element-theme:** align `card-header` typography to design specs ([e8172bc](https://github.com/siemens/element/commit/e8172bca792f52ab002197d51a90df304bda64ba))
* **forms:** align `.form-control` text-color with UX specs ([d9f1f99](https://github.com/siemens/element/commit/d9f1f99e63911d3c4bc4eb511516e6638740d1e0))
* **header-dropdown:** decrement backdrop counter for every nested level on close ([f17380e](https://github.com/siemens/element/commit/f17380ec3ed6468b44ce374ae24b9307f0d8ab68))
* **list-widget:** use translated labels for list widget filtering and sorting ([376f9bd](https://github.com/siemens/element/commit/376f9bd13dccc2b4a7f9d6677a4e3a6621654625))
* **live-preview:** rendering error text not readable ([9d0e650](https://github.com/siemens/element/commit/9d0e65081d4d863466b08966aea0306f677620be))
* **loading-spinner:** update blocking state when toggled at runtime ([143ca08](https://github.com/siemens/element/commit/143ca087b09dbe730b1fcf5b1c898096943ff678))
* **native-charts:** fix visual in single gauge chart with min > 0 ([d21ec84](https://github.com/siemens/element/commit/d21ec84791a68a9273aa13c1eef5ea5df780bcdb))
* **pagination:** improve accessibility of current page button ([2db7ded](https://github.com/siemens/element/commit/2db7ded32015b6e6d04253455c5a4f239d4ea376))
* **pills-input:** show correct cursor when hovering delete ([14d3b44](https://github.com/siemens/element/commit/14d3b44a6ab774e33b2174fc4475d33b6c63c4e6)), closes [#888](https://github.com/siemens/element/issues/888)
* **status-bar:** fix responsive mode items not updating ([88e97e4](https://github.com/siemens/element/commit/88e97e4a20b7b09d9b751e20af0ef51216087ab8))
* **status-bar:** focus outline hidden behind background color ([45c83d6](https://github.com/siemens/element/commit/45c83d62f905480bf035ba2a3acc78b1424e9073))

# [49.6.0](https://github.com/siemens/element/compare/v49.5.0...v49.6.0) (2026-04-13)


### Features

* **schematics:** add migration schematic for modal options from `initialState` to `inputValues` ([37401de](https://github.com/siemens/element/commit/37401dee72299dad7ac9c754d1f7e91daa3b539c))


### Bug Fixes

* **datepicker:** set correct range preview on dateRange input changes ([d34bd15](https://github.com/siemens/element/commit/d34bd153499c2510c3ec31680207dbe81e85abc8))
* **live-preview:** code editor cursor position misaligned ([25ce952](https://github.com/siemens/element/commit/25ce9526171a62ebe0cc551df6ab7dd4ab74ab61))
* **theme:** align checkbox and radio inputs ([0332eb4](https://github.com/siemens/element/commit/0332eb4e56124d1dc038a5902512014549312be8))
* **toast-notification:** fix missing toasts when called during bootstrap ([bfa89b8](https://github.com/siemens/element/commit/bfa89b826eb3fffb6cd1c34cc1dd2c2604ff3c98))
* **tooltip:** remove min-width constraint from tooltip ([548b313](https://github.com/siemens/element/commit/548b313743d0f9052496276055d93ce41efc7c6f))

# [49.5.0](https://github.com/siemens/element/compare/v49.4.0...v49.5.0) (2026-04-09)


### Features

* **element-theme:** introduce btn ghost style ([63dcabb](https://github.com/siemens/element/commit/63dcabba9d0e4c540cd0566ebdb77fdc7cbe8d6d))
* **microchart-progress:** improve accessibility ([f0de43a](https://github.com/siemens/element/commit/f0de43aff96d25f11c359b5ebd6aa7eb2b768126))
* **modal:** migrate .modal-backdrop to use CSS starting-style instead of using timers ([abf3119](https://github.com/siemens/element/commit/abf31198c60ae4093e61ecff93a2be3f42f40e2b))
* **navbar-vertical-next:** add navbar-vertical-next component ([5a378b6](https://github.com/siemens/element/commit/5a378b68d50f8da64646a47b2191aacbde695c77))


### Bug Fixes

* **buttons:** selection buttons hover state ([5bbba31](https://github.com/siemens/element/commit/5bbba3180e049e6ef14591da7e7c4479cc4227eb))
* **charts:** import missing echarts imports ([fd1a5e0](https://github.com/siemens/element/commit/fd1a5e0dd2bd825ac88c3f47e2b2350c9a1c76f7))
* **charts:** visualize datasets in si-chart-cartesian and si-chart ([233009b](https://github.com/siemens/element/commit/233009bb282a76a209e60b8989ec4d200be0481d)), closes [#1761](https://github.com/siemens/element/issues/1761)
* **chat-messages:** improve chat container layout ([b9c27b4](https://github.com/siemens/element/commit/b9c27b4fd0caa061afaeab57d89de44fcb0d940d))
* **dashbaords-ng:** use square icon style for edit button ([daf06ee](https://github.com/siemens/element/commit/daf06eee58269e3a2c7d95253914ac0af66d6bee))
* **dashboards-ng:** use siTooltip over html native tooltip ([712e77b](https://github.com/siemens/element/commit/712e77bd1567c4a5745f2d66fe2a13d8aa973671))
* **datatable:** use correct header-height ([4d96425](https://github.com/siemens/element/commit/4d964257b9c7d1d316b37b67bf83ad36ebc1421c))
* **element-theme:** reduce button padding to align with design specs ([b98ef66](https://github.com/siemens/element/commit/b98ef663cf779f6647120cf4c9ffafe24f001625)), closes [#1801](https://github.com/siemens/element/issues/1801)
* **file-uploader:** fix icon and text alignment ([0ebca28](https://github.com/siemens/element/commit/0ebca28d9209864d509fea7b497a1606b165c661))
* **filtered-search:** only emit criteriaValueChange once after option selection ([cf8fbd8](https://github.com/siemens/element/commit/cf8fbd8c703f42262275337ac9bcc36845dd2812))
* **live-preview:** hide StackBlitz button without element-theme dependency ([d885f54](https://github.com/siemens/element/commit/d885f54480ffb2a8e52ed2a77f7ecaa57eddde68))
* **tooltip:** remove aria-describedby when tooltip is disabled ([d204337](https://github.com/siemens/element/commit/d20433796d7672c97eddacff3473090f7325dcc2))
* **tree-view:** ensure contextMenuItems input changes are automatically applied ([1a0f1c4](https://github.com/siemens/element/commit/1a0f1c45f1553a390b0844db942c93add9775b0b))
* **typography:** align `code` and `pre` tags with UX ([81de50b](https://github.com/siemens/element/commit/81de50b133ad3cc5fad447898af16c10f8beca8c))


### NOTES

* **element-theme:** The ghost button naming deviates from the usual button naming convention to avoid breaking changes.
    The `.btn-primary-ghost` class has been added to represent the updated ghost button style,
    while the `.btn-ghost` class continues to represent the tertiary ghost style buttons.

    With the next major release, the ghost button naming will be updated to match the button naming conventions.

# [49.4.0](https://github.com/siemens/element/compare/v49.3.0...v49.4.0) (2026-03-26)


### Features

* **threshold:** add useAliasForStepValues input to display alias labels ([1dadebc](https://github.com/siemens/element/commit/1dadebc2b5323f227a8ed4e4c01a64d0e3643f5a))


### Bug Fixes

* **application-header:** highlight active route on mobile ([4d25237](https://github.com/siemens/element/commit/4d252373f7cbea10c7097cab216155ccb184c658))

# [49.3.0](https://github.com/siemens/element/compare/v49.2.0...v49.3.0) (2026-03-25)


### Features

* **card:** add support for `card-outline` ([2ef16f9](https://github.com/siemens/element/commit/2ef16f99a64830600eff3ba81a76abddd7e3f1e8))
* **dashboards-ng:** extend module-federation version range to include v21 ([e669f31](https://github.com/siemens/element/commit/e669f31c3883b51a2683d8ca3d39ce6bae99981c))
* **navbar-vertical:** allow to customize search debounce time ([fe05c29](https://github.com/siemens/element/commit/fe05c290bfe39ee5f4ff4cb2d862219044d79f21))
* **side-panel:** extract status actions into new component ([f796850](https://github.com/siemens/element/commit/f79685097c48b66465df8d0fd81fd74426117d99))


### Bug Fixes

* **form:** align `col-form-label` with `form-control` and `form-check` ([bd1e763](https://github.com/siemens/element/commit/bd1e763e92096b680afb8380d3ee8ce3934432b7))
* **form:** prevent feedback icon from disappearing on hover in readonly inputs ([52a3441](https://github.com/siemens/element/commit/52a3441e02163f31317700e42333ba6d066144d7))
* **header-dropdown:** use correct icon size for checked item ([047ded0](https://github.com/siemens/element/commit/047ded01c82f22d00a3ef924d304387d9ed58e2a))
* **side-panel:** use correct spacing in collapse mode ([5c1fd2b](https://github.com/siemens/element/commit/5c1fd2b4595b604b3990917b0eb5a177dabacdf9))


### DEPRECATIONS

* **side-panel:** The input `SiSidePanelContentComponent.statusActions` should no longer be used.
    Use the new `<si-side-panel-actions>` instead:

    ```html
    <si-side-panel-content>
      <si-side-panel-actions>
          <button
            type="button"
            si-side-panel-action
            icon="element-alarm-background-filled"
            iconColor="status-danger"
            stackedIcon="element-alarm-tick"
            stackedIconColor="text-body"
            (click)="action()"
          >
            Action
          </button>
      </si-side-panel-actions>
    </si-side-panel-content>
    ```

# [49.2.0](https://github.com/siemens/element/compare/v49.1.0...v49.2.0) (2026-03-18)


### Features

* **live-preview:** support creating a stackblitz based on an example ([e5a6877](https://github.com/siemens/element/commit/e5a687733609dda08a6cc073ec5eecd01045de37))
* **ngx-datatable:** support `@siemens/ngx-datatable` v26 ([a872638](https://github.com/siemens/element/commit/a87263801f7414be393b88857540014d3599a843))
* **typeahead:** make overlay scroll strategy configurable ([3bd1e5a](https://github.com/siemens/element/commit/3bd1e5a0b1a9e14137d4a8683656320e85eeaa40))


### Bug Fixes

* **maps:** add extraProperties to map feature point to match MapPointMetaData interface ([a337170](https://github.com/siemens/element/commit/a337170a416010c2a0705fd2fead307bbdce2ca8))
* **map:** show popover with name and description on click ([21b9d2e](https://github.com/siemens/element/commit/21b9d2e91a43e748804b14262a526f3341c9baea))
* **select:** optimize single selection rendering ([2873d0b](https://github.com/siemens/element/commit/2873d0b9e0581ab5f187dc0e3e3c02a75d488596))

# [49.1.0](https://github.com/siemens/element/compare/v49.0.0...v49.1.0) (2026-03-13)


* Revert "chore(element-ng): narrow @siemens/ngx-datatable peer dependency to v25" ([cc760f1](https://github.com/siemens/element/commit/cc760f17df13ede4d3d209c68d526e441ad3ac5a))


### Features

* **datatable:** add theming for the datatable summary row ([9f5a354](https://github.com/siemens/element/commit/9f5a354ac44b7a11d4dcabd3edad88b975cabebf))
* **landing-page:** add default texts for forgot password and register now links ([b4dc71a](https://github.com/siemens/element/commit/b4dc71a30adafc12b1933240e6eebf7e0fb8fca8))
* **live-preview:** allow apps to use AOT compilation with live preview ([240ed53](https://github.com/siemens/element/commit/240ed53c180de4d21eae1c50a8fc77eb4d1756d6))
* **tabs:** add contentOverflowAuto attribute to si-tabset for auto-scrolling ([b4d22b8](https://github.com/siemens/element/commit/b4d22b81507f20968bd3b16f3d4976adba77839f))
* **tabs:** provide the ability to render a tabpanel outside the tabset via CDK DOM Portal ([3c6a39e](https://github.com/siemens/element/commit/3c6a39e483dec471c3ce031fb5524f82f5f9de76))
* **typeahead:** experimental option source with loading state ([a673a56](https://github.com/siemens/element/commit/a673a561c23cf75259c00191d4d81b00a107d0fa))


### Bug Fixes

* **card:** use correct spacing in `si-action-card` ([4c15dad](https://github.com/siemens/element/commit/4c15dad9e615ea980017f5200d1c46180597c1c0))
* **dashboards-ng:** prevent unnecessary widgetRef config updates ([9032307](https://github.com/siemens/element/commit/9032307f25576228b954bc9709a17c2a6b826765))
* **filtered-search:** only emit `doSearch` once for each change ([c75bde8](https://github.com/siemens/element/commit/c75bde810ef64e6150a0a59d46ac648bf950a7ce))
* **landing-page:** pass loginAlert action and translationParams ([71854e6](https://github.com/siemens/element/commit/71854e631d41459d0013c6a990a14f072f926d0e)), closes [#1555](https://github.com/siemens/element/issues/1555)
* **landing-page:** prevent initial animation ([0c9ce58](https://github.com/siemens/element/commit/0c9ce58c5aa7020294e54cf8684aecec9b0e1cad))
* **launchpad:** align external icon size and spacing with design specs ([d04db2a](https://github.com/siemens/element/commit/d04db2a90dc47d4e0be4a9c5aa10e34f800c51e7))
* **navbar-vertical:** remove absolute positioning from title ([b45b7a3](https://github.com/siemens/element/commit/b45b7a3560e59b7579cd58375d11de41781164c6))
* **schematics:** distinguish files from directories during ts compilation ([e010e2c](https://github.com/siemens/element/commit/e010e2ceab3a350f0d2ee4c1ec9ab840b7c386c2))
* **side-panel:** hide fullscreen button on smaller breakpoints ([282005b](https://github.com/siemens/element/commit/282005bb6aa6ad9ed8aa0ef2189b7001a95262f8)), closes [#1529](https://github.com/siemens/element/issues/1529)
* **typography:** align `lead` with `body-lg` ([95cc743](https://github.com/siemens/element/commit/95cc743b0eed53cb951aaa4c0d3aa7da757b0c06))

# [49.0.0](https://github.com/siemens/element/compare/v48.9.0...v49.0.0) (2026-02-18)

[Release blog post: "Welcome Element v49!"](https://blog.siemens.com/2026/02/welcome-element-49/)

### Features

* **ag-grid:** add Element theme for AG Grid ([0c6ad96](https://github.com/siemens/element/commit/0c6ad96bc3b8fb3d5018b612fba2dd9dbfb47708))
* **angular:** update to Angular 21 ([1f6ff72](https://github.com/siemens/element/commit/1f6ff72c5fa88d77d42505f257167a21991e0334))
* **buttons:** add square icon buttons ([acb4069](https://github.com/siemens/element/commit/acb40695dbc8b1d033b664d4faf28004fab7e2ef))
* **buttons:** unify sizing across text and icon variants ([d3c42ba](https://github.com/siemens/element/commit/d3c42ba3a0fbcd69baa1978cbf3105a184fdae1e))
* **buttons:** update selection buttons to support tooltips ([4893864](https://github.com/siemens/element/commit/4893864b2e12fb75415214bc0e3f808917e4c49c))
* **charts:** theme change without reloading the chart ([48aee8e](https://github.com/siemens/element/commit/48aee8e97fd3c75a42b71821e594026f1779ed98))
* **charts:** split into separate entry point ([06ca45e](https://github.com/siemens/element/commit/06ca45e6b4fc69d98f893d814fdd8c1d2c3fe8d4))
* **chat-messages:** add ai-welcome-screen component ([1aaaf7c](https://github.com/siemens/element/commit/1aaaf7c44dd1aa23de52adfb7e14fa1385124263))
* **content-action-bar:** add tooltip support ([8a153c3](https://github.com/siemens/element/commit/8a153c36b56ddefab93a0cbaf8ad5b3df596822c))
* **dashboards-ng:** custom id provider for widget instance ([f815092](https://github.com/siemens/element/commit/f815092bf2c01cfacc0b120654b13caaf79d5535))
* **dashboards:** add support for primary and secondary toolbar actions via component inputs ([bc4d0d2](https://github.com/siemens/element/commit/bc4d0d2dd18570c08ed0c024ecaac65c2dd2afe8))
* **dashboards:** native federation ([f81c5a4](https://github.com/siemens/element/commit/f81c5a4d2381f797495dce679c37e5d2647314b4))
* **element-ng:** replace `@angular/animations` with native CSS ([4ae0b79](https://github.com/siemens/element/commit/4ae0b795ea832f7d0b0fadc921501cfe52c108a8))
* **element-theme:** introduce new active states ([d917006](https://github.com/siemens/element/commit/d917006ecdd3aaf29b9f15464ef9b4ce6bdff85d))
* **file-uploader:** provide translation params to uploader messages ([d6dfadf](https://github.com/siemens/element/commit/d6dfadf581a657dae0669a5ee516ca30521053c1)), closes [#1447](https://github.com/siemens/element/issues/1447)
* **form:** extend and align validation messages with UX guidelines ([13f8c88](https://github.com/siemens/element/commit/13f8c88782dc533dd033e05aa695086fb116f1b9)), closes [#1373](https://github.com/siemens/element/issues/1373)
* **forms:** derive validation border via CSS on `.form-control-wrapper` ([85bcfb3](https://github.com/siemens/element/commit/85bcfb3891da97faf2de75639b90da073979728c)), closes [#1339](https://github.com/siemens/element/issues/1339)
* **icon:** enable svg icons by default ([9093f59](https://github.com/siemens/element/commit/9093f595d8860f809248438a7561a0c7e6cba64c))
* **icons:** use open source icons ([be23170](https://github.com/siemens/element/commit/be23170793cc2e37b5abd34a6f0d8b8823e7f7b4))
* **landing-page:** remove registration introduction text due to ux guidelines ([10c08f8](https://github.com/siemens/element/commit/10c08f8962cdaeff80aac9b9fdf08e9e4f81d971))
* **launchpad:** align to new style and responsive design ([643f66c](https://github.com/siemens/element/commit/643f66c290c34c993488e3aa0b4339f86cfe6a93))
* **list-details:** stabilize APIs and remove experimental flag ([cb3ad59](https://github.com/siemens/element/commit/cb3ad59fefeee62acb0cb946ae6d2cf1a1a82e0a))
* **live-preview:** use siemens syntax highlighting colors ([f2b77a8](https://github.com/siemens/element/commit/f2b77a82cca66f53d036b56cd3f84d8690e667e3))
* **navbar-vertical:** update badges visibility logic ([acd4456](https://github.com/siemens/element/commit/acd44560971ea39d0a7add44ca2d075183dd0a0d))
* **navbar-vertical:** use `siTooltip` for collapsed items ([515137a](https://github.com/siemens/element/commit/515137a35214d36e80ea75adce2ef6f5da1e82d0))
* **npm:** add support for ngx-translate v17 ([56e04bf](https://github.com/siemens/element/commit/56e04bf1b1d2fca8ab3f3e66fc06976313f368e8))
* **password-toggle:** support form validation for si-password-toggle ([caca09e](https://github.com/siemens/element/commit/caca09e9e330429efdf6cafb060d36b699cdd08d))
* **schematics:** add class member replacement functionality ([f31da29](https://github.com/siemens/element/commit/f31da2963a64ab62ced865e641229aaa9cdbafa4))
* **schematics:** add element class migration for element styling changes ([94d9bcf](https://github.com/siemens/element/commit/94d9bcfa8cab8506a191dc7b92920f26659bc744))
* **schematics:** add icon path migration schematic to update icon imports ([0d99124](https://github.com/siemens/element/commit/0d99124da8000b3d19ceebececfbc9343ca28d51))
* **schematics:** add migration for Simpl* to Si* module renamings ([2b28daf](https://github.com/siemens/element/commit/2b28daf501dd266ccfe9fd805769a9d1bd50a53c))
* **schematics:** add new schematics data for version 49 ([41535ca](https://github.com/siemens/element/commit/41535cafe7fe220bfdd567bf6a321a8e9823e49e))
* **schematics:** add ng-update schematic ([4622b60](https://github.com/siemens/element/commit/4622b60c7492b6fb096fd4921cbf90116ff74d69))
* **schematics:** remove OSS migration schematics ([8bfc8bf](https://github.com/siemens/element/commit/8bfc8bf27b5c6667120c4f46eddd2e9ef25c5c3a))
* **schematics:** rename output-names and component-names model ([ebbf217](https://github.com/siemens/element/commit/ebbf21772b9818a175d5c52b5607378f871346b0))
* **schematics:** update schematics for dashboards config token migration ([ea54afb](https://github.com/siemens/element/commit/ea54afb1e6d804059c2e760205c3a56cb3e97033))
* **side-panel:** add backdrop support ([fb9fefd](https://github.com/siemens/element/commit/fb9fefd84ab2c58de8a99e35dd9db7c1d9813e70))
* **tooltip:** add animation ([a3e09ea](https://github.com/siemens/element/commit/a3e09eaf4122dbfdf1070db4f27f9be7acd34775))


### Bug Fixes

* **breadcrumb:** align with Figma component ([36147b6](https://github.com/siemens/element/commit/36147b6a8c4026416d6a0c6752f4d90a5c25218d))
* **buttons:** button group sizing ([f928791](https://github.com/siemens/element/commit/f9287918f3b7c923673bce463054a677dbab735a))
* **charts:** update progress chart colors on theme change ([be0defc](https://github.com/siemens/element/commit/be0defce4b1f119131a8f6aec353e69fa03ac781))
* **chat-messages:** improve scroll responsiveness and expose scroll methods on si-chat-container ([58b6c2e](https://github.com/siemens/element/commit/58b6c2e42e1d5e3725dd0dc9c428574fcb36e8c5))
* **dashboards-ng:** correctly overlap gridstack resize icon on custom resize icon ([0db47e7](https://github.com/siemens/element/commit/0db47e74f10909e29bc5763dd0726692f007b0e2))
* **dashboards-ng:** drop ngx-translate peerDependency ([b5fa436](https://github.com/siemens/element/commit/b5fa43685fdad2b8844e0a7f60f52e24dea8f7f1))
* **dashboards-ng:** use consistent spacing for draggable-overlay ([d73d785](https://github.com/siemens/element/commit/d73d78597ab822095eeaaeac60eebc244df95e53))
* **date-range-filter:** correctly update range when toggling advanced mode ([287dedb](https://github.com/siemens/element/commit/287dedb877b142c5d0d6838c75f4e605217e9212))
* **datepicker:** update date even on changing only time ([b3b3c8f](https://github.com/siemens/element/commit/b3b3c8fb66749d75aefee21217f30d30a53a1fe1)), closes [#1431](https://github.com/siemens/element/issues/1431)
* **deps:** add missing peer dependencies for dashboards-ng, maps-ng and native-charts-ng ([1c8b49a](https://github.com/siemens/element/commit/1c8b49a14e3820f7084db6bf0fe9537afd1642f1))
* **file-uploader:** center file types text in si-file-dropzone ([e12fff8](https://github.com/siemens/element/commit/e12fff877e65d4a9dac3f27917b28d5874d52628))
* **filtered-search:** avoid expression change errors in zoneless apps ([025ccf9](https://github.com/siemens/element/commit/025ccf9e3da0a13d703d87ad3e5c6b3019eaed76))
* **icon:** ng-deep styles not getting applied with webpack builds ([5bbf233](https://github.com/siemens/element/commit/5bbf23369c16554c52cf951c3b0a9880e9e877e5))
* **inline-notification:** remove colon from heading ([800ee01](https://github.com/siemens/element/commit/800ee0171cd8e6ebbda9bd8a2b3584697b0b876f))
* **ip-input:** retain cursor position when inserting characters ([2084039](https://github.com/siemens/element/commit/208403961cbcfbfd65b32a7f9032c1be51352ba6))
* **list-details:** prevent half visible content ([9b43b9d](https://github.com/siemens/element/commit/9b43b9d9907a3dbcde6dd17418f8595e51adb4f0))
* **live-preview:** support zoneless ([6d83417](https://github.com/siemens/element/commit/6d83417092d71623df3b5864833c30b17f8d9a94))
* **navbar-vertical:** focus and active state handling ([2edbcc9](https://github.com/siemens/element/commit/2edbcc90f37e679993fbb2e2abe0bfea28ac4326))
* **pills-input:** only show placeholder text when a string is provided ([4e1ccdf](https://github.com/siemens/element/commit/4e1ccdf230f5747a8d21affb562f931db205f710))
* **schematics:** remove unused simpl-siemens-migration schematic ([56d5c79](https://github.com/siemens/element/commit/56d5c79e351d07497a2599ed4d39f17f88528793))
* **select:** maintain filtered rows when updating all rows ([769a8f7](https://github.com/siemens/element/commit/769a8f72bb0a5aefafbd9e1a94cd8c0f3bf54e3c))
* **side-panel:** set default display to inline-flex ([5317335](https://github.com/siemens/element/commit/5317335cc099d3fd8ec40ee5ef038e5bd6c5fb1d))
* **toast-notification:** restore RTL for toast notification ([a4732be](https://github.com/siemens/element/commit/a4732beb18b25190fc46a0ce694a0800c3c42842))
* **tooltip:** always show if hovered or focused ([b55e175](https://github.com/siemens/element/commit/b55e1751516c69a35d7e1055e85c843b5cc37cf9))
* **tooltip:** update content while tooltip is open ([f279709](https://github.com/siemens/element/commit/f279709117cb882960b48d38ac19574196ac079b))
* **tree-view:** use hasAnyChildren from parent to determine inline padding ([9d37335](https://github.com/siemens/element/commit/9d37335f350faf53d504c96e2ab89f4303f8bcc9))
* **typeahead:** treat `space` as normal search text in multi select ([75f293d](https://github.com/siemens/element/commit/75f293d722db97cad863206ff1de0181fc18e731))
* **wizard:** align save button correctly when hideNavigation is true ([4a1ec89](https://github.com/siemens/element/commit/4a1ec89f003167ee6464446151f0d7505943d34d))


### NOTES

* **icons:** We updated the icons’ underlying grid.
    The geometry has been improved to allow proportional scaling at 16, 20, and 24 px,
    with line thickness adjusted accordingly.
    This also allows scaling up, if needed, in 4 px increments.
    The new icon set also has reduced built-in margins around the icons,
    improving visual balance with surrounding elements.

* **navbar-vertical:** The badge behavior in the vertical navbar has been updated. Badge
    colors are now consistent in both collapsed and expanded states, text-only
    badges are detected and rendered as a simple dot in collapsed mode.
    In addition, a new input property `hideBadgeWhenCollapsed` allows
    to optionally hide the badge when the navbar is collapsed (by default,
    badges remain visible in both states), improving flexibility and visual consistency.

* **launchpad:** The `subtitleText` input no longer shows "Access all your apps" by default.
    To maintain the previous behavior, explicitly set the input.

* **buttons:** The new square icon buttons (`.btn-icon`) are introduced as the
    new default style for icon buttons. The existing circle buttons (`.btn-circle`)
    are now reserved for cases where a circular shape is explicitly required.

* **buttons:** The minimum inline size for standard buttons (excluding circle, link, close, and icon variants) has been reduced from `100px` to `80px`. This provides more flexibility for compact layouts and the buttons appear narrower compared to earlier versions.
* **side-panel:** Backdrop support has been added to the side-panel. By default, the side-panel will now render a modal backdrop that blocks background interactions
    and closes the panel on click. To restore the previous behavior (without a backdrop), set `disableBackdrop` to `true`.

* **typeahead:** The typeahead multi selection which is also used in the `filtered-search`
    no longer selects values when pressing `space`.
    Instead `space` is treated as a normal search value.

* **angular:** The whitespace character between time and meridian in date/time formats has changed with Angular 21.
    The format now uses a narrow no-break space (U+202F) instead of a regular space. 
    See https://github.com/angular/angular/issues/65707 for more details.

### BREAKING CHANGES

* **icon:** `<si-icon>` now renders icons by default as SVG instead of using the icon-font.
    `element-*` icon classes are not affected by this change.

    SVG icons render slightly differently so VRT snapshots may need to be updated.

    To restore the previous behavior, opt-out SVG icons.
    ```ts
    provideIconConfig({ disableSvgIcons: true })
    ```

* **landing-page:** The `registerNowIntroText` input has been removed to align with UX guidelines.
    Remove all usages.

* **file-uploader:** File uploader translation strings now require interpolation placeholders.

    The `SiFileUploaderComponent` and `SiFileDropzoneComponent` inputs:

    - `maxFileSizeText` requires the placeholder `{{maxFileSize}}` to display the maximum file size.
    - `acceptText` requires the placeholder `{{accept}}` to display the accepted file types.
    - `maxFilesReachedText` requires the placeholder `{{maxFiles}}` to display the maximum number of files allowed.

    Migration guide for english default translation keys:

    Before:
    ```json
    {
      "SI_FILE_UPLOADER.MAX_SIZE": "Maximum upload size",
      "SI_FILE_UPLOADER.ACCEPTED_FILE_TYPES": "Accepted file types",
      "SI_FILE_UPLOADER.MAX_FILE_REACHED": "Maximum number of files reached"
    }
    ```

    After:
    ```json
    {
      "SI_FILE_UPLOADER.MAX_SIZE": "Max. {{maxFileSize}} upload size.",
      "SI_FILE_UPLOADER.ACCEPTED_FILE_TYPES": "Accepted file types: {{accept}}.",
      "SI_FILE_UPLOADER.MAX_FILE_REACHED": "Max. {{maxFiles}} files"
    }
    ```

* **element-ng:** Animations can no longer be disabled using
    `@angular/animations` specific features like:
    - `NoopAnimationsModule`
    - `BrowserAnimationsModule.withConfig({disableAnimations: false})`
    - `provideNoopAnimations`
    - `provideAnimationsAsync('noop')`

    Use CSS to disable animations. See: https://element.siemens.io/architecture/motion-animation/

* **icons:** `@simpl/element-icons` package replaced by `@siemens/element-icons`.

    The new icon set implements the new icon style, which has a reduced margin
    around the icons.

    Replace the package:
    1. Uninstall `@simpl/element-icons`
    2. Install `@siemens/element-icons`
    3. Adjust import in style sheet.
       Before: `@use '@simpl/element-icons/dist/style/simpl-element-icons';`
       After: `@use '@siemens/element-icons/dist/style/siemens-element-icons';`
    4. Adjust SVG imports:
       Before: `import { ... } from '@simpl/element-ng/ionic';`
       Before: `import { ... } from '@simpl/element-ng/svg';`
       After: `import { ... } from '@siemens/element-icons';`

    Adjust styles:
    Always use the correct classes for sizing an icon:
    - (small: 16px): `<si-icon class="icon-sm" icon="..." />`
    - (default: 20px): `<si-icon class="icon" icon="..." />`
    - (large: 24px): `<si-icon class="icon-lg" icon="..." />`

    As the icons new have a reduced built-in margin, spacings must be adjusted:
    - remove negative margins, which previously were needed to remove the spacing overhead
    - add extra spacing-1 between icons and inline-text

    Element components have those changes automatically applied (including buttons).
    When updating follow Element recommendations, always use the `icon` classes
    and remove custom overrides.

* **tooltip:** The `triggers` input has been removed to align the behavior with accessibility guidelines.
    Remove all usages. The tooltip will always be shown if the target element is focused or hovered.

* **buttons:** Removed the class `btn-xs`, use instead `btn-sm` for icon buttons.

    Button heights has been standardized to fix misalignment between text buttons and icon buttons.

    All button sizes now follow the same specifications:
    - Default: 32px
    - Large (btn-lg): 40px
    - Small (btn-sm): 24px (reduced from 28px for text buttons)

    Changes:
    * btn-sm reduced to 24px to preserve the 8px increment scale (24 → 32 → 40)
    * icon buttons now match text button heights

    Update your code if it relies on previous `.btn-circle` sizing:

    Before:
    ```html
    <!-- Circle buttons had inconsistent height mapping -->
    <button class="btn btn-circle">...</button> <!-- was 40px -->
    <button class="btn btn-circle btn-sm">...</button> <!-- was 32px -->
    <button class="btn btn-circle btn-xs">...</button> <!-- was 24px -->
    ```

    After:
    ```html
    <!-- Circle buttons now align with text button sizes -->
    <button class="btn btn-circle btn-lg">...</button> <!-- 40px - add btn-lg -->
    <button class="btn btn-circle">...</button> <!-- 32px - now default -->
    <button class="btn btn-circle btn-sm">...</button> <!-- 24px - now matches text btn-sm -->
    <!-- btn-xs has been removed - use btn-sm for 24px buttons -->
    ```

    If you were using `btn-xs`, replace it with `btn-sm` to maintain the same 24px size.

* **npm:** `ngx-translate` now requires an explicit `missingTranslationHandler` to provide default translations for Element.

    Add `provideMissingTranslationHandlerForElement()` to your `TranslateModule` or provider configuration:

    ```ts
    <!-- Before with TranslateModule -->
    TranslateModule.forRoot({
      ...
    });
    <!-- After -->
    TranslateModule.forRoot({
      // Translate configuration
      ...,
      missingTranslationHandler: provideMissingTranslationHandlerForElement()
    });

    <!-- Before with TranslateModule and missing translation handler -->
    TranslateModule.forRoot({
      ...,
      missingTranslationHandler: {
        provide: MissingTranslationHandler, useClass: MyMissingTranslationHandler
      }
    });
    <!-- After -->
    TranslateModule.forRoot({
      // Translate configuration
      ...,
      missingTranslationHandler: provideMissingTranslationHandlerForElement({
        provide: MissingTranslationHandler, useClass: MyMissingTranslationHandler
      })
    });

    <!-- Before with provider function -->
    provideTranslateService({
      // Translate configuration
      ...
    });
    <!-- After -->
    provideTranslateService({
      ...,
      missingTranslationHandler: provideMissingTranslationHandlerForElement()
    });
    ```

* **angular:** Angular 21+ is required.
    Follow the Angular update guide to update your app: <https://angular.dev/update-guide?v=20.0-21.0>

* **dashboards-ng:** New widgets are now assigned IDs upon creation using the `SiWidgetIdProvider.generateWidgetId`, rather than using temporary `NEW_WIDGET_PREFIX` IDs that are replaced on save.

    The `save()` method signature in the abstract class `SiWidgetStorage` has been modified to separate existing widgets from new widgets:

    Before:

    ```ts
    abstract save(
      widgets: (WidgetConfig | Omit<WidgetConfig, 'id'>)[],
      removedWidgets?: WidgetConfig[],
      dashboardId?: string
    ): Observable<WidgetConfig[]>;
    ```

    After:
    ```ts
    abstract save(
      modifiedWidgets: WidgetConfig[],
      addedWidgets: WidgetConfig[],
      removedWidgets?: WidgetConfig[],
      dashboardId?: string
    ): Observable<WidgetConfig[]>;
    ```

    `addedWidgets` array will contain new widgets with ids generated by `SiWidgetIdProvider.generateWidgetId`.

* **element-ng:** Dropped support for @siemens/ngx-datatable versions 22-24. Only version 25 is now supported as a peer dependency.
* **filtered-search:** Empty `value` fields of criterion options
    are no longer replaced with the value from the `label`.

    Always provide a correct `value`.

* **typescript:** Element now requires ECMA script 2024 or newer.
    This is implemented by all evergreen browsers for more than two years.

* **form:** The input `SiFormItemComponent.label` is now required. This change ensures that `si-form-item` components meet accessibility standards as inputs always require a label. Provide a label that describes the input properly. Do NOT provide an empty string.
* **form:** The property `SiFormItemControl.errormessageId` is now required. All implementations of `SiFormItemControl` must provide this property to ensure proper accessibility support for error messages.
* **split:** The default value of `SiSplitPartComponent.collapseOthers` input has been changed from `true` to `false`. Previously, when a split part was collapsed, all split parts between it and the end of the split in the respective direction would also collapse automatically. Now, by default, only the individual split part will collapse.
* **toast-notification:** Removed type `ToastStateName`, use type `StatusType` which can be imported from `@siemens/element-ng/common` instead. The `StatusType` omits the `connection` state which was legacy code and should not be used anymore. This change affects below interfaces/apis where the above type should be adapted accordingly.

    - `SiToastNotificationService.queueToastNotification`
    - `SiToast` interface
    - `SiToastNotificationService.showToastNotification`
    - `SiToastNotificationService.hideToastNotification`

* **filtered-search:** Removed type `Criterion`. Use more specific types `CriterionValue` or `CriterionDefinition` instead for below inputs and output.

    - `SiFilteredSearchComponent.lazyCriterionProvider`
    - `SiFilteredSearchComponent.criteria`
    - `SiFilteredSearchComponent.doSearch`

    ```ts
    <!-- Before -->
      readonly lazyCriterionProvider =
        input<(typed: string, searchCriteria?: SearchCriteria) => Observable<Criterion[] | CriterionDefinition[]>>();

    <!-- After -->
      readonly lazyCriterionProvider =
        input<(typed: string, searchCriteria?: SearchCriteria) => Observable<CriterionDefinition[]>>();
    ```

    ```ts
    <!-- Before -->
      readonly criteria = input<Criterion[] | CriterionDefinition[]>([]);

    <!-- After -->
      readonly criteria = input<CriterionDefinition[]>([]);
    ```

    ```ts
    <!-- Before -->
      onSearch(searchCriteria: SearchCriteria) {
        const criterionValues: Criterion[] = searchCriteria.criteria;
      }

    <!-- After -->
      onSearch(searchCriteria: SearchCriteria) {
        const criterionValues: CriterionValue[] = searchCriteria.criteria;
      }
    ```

* **filtered-search:** Removed `SiFilteredSearchComponent.readonly` input. Use `SiFilteredSearchComponent.disabled` instead.
* **select:** Removed deprecated interface `SelectOptionLegacy`. Use interface `SelectOption` instead.

    The options can be converted like below:

    Before:

    ```ts
    const options: SelectOptionLegacy[] = [
      { id: '1', title: 'Option 1' },
      { id: '2', title: 'Option 2', icon: 'check', color: 'text-success', disabled: false }
    ];
    ```

    After:

    ```ts
    const options: SelectOption<string>[] = [
      { type: 'option', value: '1', label: 'Option 1' },
      { type: 'option', value: '2', label: 'Option 2', icon: 'check', iconColor: 'text-success', disabled: false }
    ];
    ```

* **select:** Removed deprecated output `SiSelectComponent.dropdownClose`. Use output `SiSelectComponent.openChange` instead.
* **unauthorized-page:** Removed the deprecated `SiUnauthorizedPageComponent` component. Use the `SiInfoPageComponent` component with the `si-info-page` element instead. The `SiInfoPageComponent` is a superset of this component and supports the same use cases and more.

    Before:

    ```html
    <si-unauthorized-page
      heading="Access denied"
      subHeading="You are not authorized to access this section."
      description="Contact your administrator"
      [link]="{ title: 'Go back', link: '/' }"
    />
    ```

    After:

    ```html
    <si-info-page
      icon="element-warning-filled"
      iconColor="status-warning"
      titleText="Access denied"
      copyText="You are not authorized to access this section."
      instructions="Contact your administrator"
      [link]="{ title: 'Go back', link: '/' }"
    />
    ```

* **dashboards:** Removed injection token `CONFIG_TOKEN`. Use `SI_DASHBOARD_CONFIGURATION` injection token instead.
* **dashboards-ng:** Removed property `WidgetConfig.invalid`. Use `WidgetInstanceEditor.statusChanges` emitter instead.

    Example usage:
    ```ts
     this.statusChanges.emit({
        invalid: this.isInvalid
     });
    ```

* **dashboards-ng:** Removed module configuration `SiDashboardsNgModule.forRoot`. Use injection tokens `SI_DASHBOARD_CONFIGURATION` and `SI_WIDGET_STORE` directly in your app configuration.

    Before:

    ```ts
    imports: [
      SiDashboardsNgModule.forRoot({
        config: {},
        dashboardApi: {
          provide: SiWidgetStorage,
          useClass: CustomWidgetStorage
        }
      })
    ]
    ```

    After:

    ```ts
    imports: [SiDashboardsNgModule],
    providers: [
      { provide: SI_WIDGET_STORE, useClass: AppWidgetStorage },
      { provide: SI_DASHBOARD_CONFIGURATION, useValue: config }
    ]
    ```

* **modal:** Removed property `ModalOptions.initialState`. Use `ModalOptions.inputValues` instead. Note that `inputValues` only binds to component inputs, unlike `initialState`, which could set any property on the component instance.
* **dashboards/grid:** Removed property `SiGridComponent.loadingService`. Use `SiGridComponent.isLoading` instead to indicate load and save operations.
* **common:** Removed `buildTrackByIdentity()` function. Use Angular's new control-flow syntax instead.
* **common:** Removed `buildTrackByIndex()` function. Use Angular's new control-flow syntax instead.
* **buttons:** Changed selection-buttons sizing.

    The sizing has been aligned with regular buttons. The sizing classes are now consistent with standard button classes:
    - Use `btn-lg` for large selection buttons
    - Use `btn` (no modifier) for default size selection buttons
    - Use `btn-sm` for small selection buttons

    This change affects the HTML structure of selection button groups. Previously, selection buttons had different size mappings compared to regular buttons.

    Before:
    ```html
    <!-- Small selection buttons (visually same as default regular buttons) -->
    <div class="btn-group">
      <label>
        <input type="radio" class="btn-check" name="example" />
        <span class="btn btn-sm">Option 1</span>
      </label>
    </div>
    ```

    After:
    ```html
    <!-- Default selection buttons (now visually same as default regular buttons) -->
    <div class="btn-group">
      <label>
        <input type="radio" class="btn-check" name="example" />
        <span class="btn">Option 1</span>
      </label>
    </div>
    ```

* **maps:** Removed the deprecated `SiMapComponent.onResize()` method. It had no impact.
* **resize-observer:** Removed following deprecated properties from `SiResponsiveContainerDirective` in favor of signal-based properties:

    `isXs` -> Use `xs` instead
    `isSm` -> Use `sm` instead
    `isMd` -> Use `md` instead
    `isLg` -> Use `lg` instead
    `isXl` -> Use `xl` instead
    `isXxl` -> Use `xxl` instead

* **select:** Removed the `[complexOptions]` input of `si-select`. Instead use the `[options]` input which supports
    - grouping of options
    - providing values of any type

    Complex options can be converted like below:

    ```html
    <!-- Before -->
    <si-select
      [complexOptions]="{group1: [{myLabel: 'My Label', uniqueData: uniqueData}]}"
      [valueProvider]="valueProvider"
      [groupProvider]="groupProvider"
      [optionEqualCheckFn]="uniqueDataEqual"
    />

    <!-- After -->
    <si-select
      [options]="[
        {
          type: 'group',
          label: 'Group-1',
          key: 'group1 (optional)',
          options: [{type: 'option', label: 'My Label', value: uniqueData}]
        }
      ]"
      [optionEqualCheckFn]="uniqueDataEqual"
    />
    ```

* **charts/gauge:** Removed input `SiChartGaugeComponent.numberOfDecimals`. Use `SiChartGaugeComponent.minNumberOfDecimals` or `SiChartGaugeComponent.maxNumberOfDecimals` inputs instead.
* **tour:** Removed property `attachTo.on` of `TourStep` interface. It has no effect, position is automatic.

### DEPRECATIONS

* **dashboards:** `SiWidgetStorage.getToolbarMenuItems` is deprecated. Use `provideDashboardToolbarItems` in your app configuration for global toolbar items, and/or use the `primaryEditActions` and `secondaryEditActions` inputs on `SiFlexibleDashboardComponent` for dashboard specific toolbar items.

    Before (deprecated approach):

    ```ts
    export class AppWidgetStorage extends SiDefaultWidgetStorage {
      override getToolbarMenuItems = (dashboardId?: string) => ({
        primary: of([{
          type: 'action',
          label: 'Custom Action',
          action: (grid) => alert('Action!')
        }]),
        secondary: of([{
          type: 'action',
          label: 'Settings',
          action: (grid) => this.openSettings()
        }])
      });
    }
    ```

    After

    ```ts
    // For global toolbar items (shared across all dashboards):

    // standalone setup
    export const appConfig: ApplicationConfig = {
      providers: [
        provideDashboardToolbarItems({
          primary: [{
            type: 'action',
            label: 'Custom Action',
            action: (grid) => alert('Action!')
          }],
          secondary: [{
            type: 'action',
            label: 'Settings',
            action: (grid) => this.openSettings()
          }]
        })
      ]
    };

    // For module-based apps:
    @NgModule({
      providers: [
        provideDashboardToolbarItems({
          primary: [{
            type: 'action',
            label: 'Custom Action',
            action: (grid) => alert('Action!')
          }],
          secondary: [{
            type: 'action',
            label: 'Settings',
            action: (grid) => this.openSettings()
          }]
        })
      ]
    })
    export class AppModule { }

    // For dashboard-specific toolbar items:
    <si-flexible-dashboard
      [primaryEditActions]="primaryActions"
      [secondaryEditActions]="secondaryActions"
    />
    ```

* **sort-bar:** `SiSortBarComponent` and `SiSortBarModule` are deprecated.
    They originate from the older design system and do not align with current
    design guidelines. No known use case exists for this component.
    Both will be removed in v50.

* The type alias with `Simpl` prefix are deprecated, use types with `Si` prefix instead as per below

    - `SimplLineSeriesOption` -> Use `SiLineSeriesOption` instead
    - `SimplBarSeriesOption` -> Use `SiBarSeriesOption` instead
    - `SimplHeatmapSeriesOption` -> Use `SiHeatmapSeriesOption` instead
    - `SimplScatterSeriesOption` -> Use `SiScatterSeriesOption`  instead
    - `SimplCandlestickSeriesOption` -> Use `SiCandlestickSeriesOption` instead

* **buttons:** The `NotificationItemActionCircleButton` interface and 'action-circle-button' type are
    deprecated. Use `NotificationItemActionIconButton` and 'action-icon-button'
    instead. Both interfaces render square icon buttons (.btn-icon) and remain
    fully backward compatible.

* The type alias with `Simpl` prefix are deprecated, use types with `Si` prefix instead as per below

    `SimplChartsNgModule` -> Use `SiChartsNgModule` instead
    `SimplSeriesOption` -> Use `SiSeriesOption` instead
    `SimplLivePreviewRoutingModule` -> Use `SiLivePreviewRoutingModule` instead
    `SimplLivePreviewModule` -> Use `SiLivePreviewModule`  instead
    `SimplMapsNgModule` -> Use `SiMapsNgModule` instead
    `SimplNativeChartsNgModule` -> Use `SiNativeChartsNgModule` instead

* **charts:** `SiChartsNgModule` is deprecated, import individual components instead. Starting with v49, separate entry points are available for each component, allowing applications to import components from specific entry points, which helps reduce the application bundle size.
* **chart:** The method `SiChartComponent.resetChart` is deprecated and should not be used by the consumer directly.

# [48.9.0](https://github.com/siemens/element/compare/v48.8.0...v48.9.0) (2025-12-19)


### Features

* **angular:** add support for Angular 21 ([11fce52](https://github.com/siemens/element/commit/11fce52f61115fc0f0d3b18305a5ebf761fc4683))
* **dashboards-ng:** support widgets as standalone component ([5dad1d4](https://github.com/siemens/element/commit/5dad1d42b7716b43ca2907f2c1a82d0165228944))
* **filtered-search:** support free text as pills ([1970897](https://github.com/siemens/element/commit/1970897220b694007a6f9f75ec69c4dd4692a01b))


### Bug Fixes

* **charts/circle:** align with figma specs ([75157e7](https://github.com/siemens/element/commit/75157e76c34d5df3a90f2a46fa514da536c7d2e8))
* **side-panel:** ensure search bar focus outline is visible ([32d3959](https://github.com/siemens/element/commit/32d3959a01a22611226792d15081c9f740c349f2)), closes [#1204](https://github.com/siemens/element/issues/1204)


### NOTES

* **angular:** Angular without ZoneJS (Zoneless) is generally supported but due to incomplete of testing,
    it might not work in all cases.

# [48.8.0](https://github.com/siemens/element/compare/v48.7.0...v48.8.0) (2025-12-17)


### Features

* **side-panel:** add extended size option ([199e451](https://github.com/siemens/element/commit/199e4515dfa7bc6d0416eb212f2ad81b21f6d3f5))
* **side-panel:** enhance navigation with router-link and link support ([3f8679a](https://github.com/siemens/element/commit/3f8679ace83c3c2af64fc9641d4262a4d99ac254))
* **side-panel:** implement fullscreen overlay and navigation modes ([526773f](https://github.com/siemens/element/commit/526773f8208ae566f7efc8b17f79d61d98580612))


### Bug Fixes

* **date-range-filter:** update datepicker date-range on preset selection ([70433ae](https://github.com/siemens/element/commit/70433ae6d531a5f0e50fec9859146750238a651a))
* **datepicker:** convert 12 AM to 0 hours for 12-hour clock ([1f2eb16](https://github.com/siemens/element/commit/1f2eb16405e20d07609c01c984e8be04bdbe1e00))
* **icon:** render font icons when name contains kebab-case with numbers ([8684c7f](https://github.com/siemens/element/commit/8684c7f25d0bf9e53065ab346248da662fc1f672))
* **password-toggle:** hide MS Edge built-in reveal toggle icon ([fdba859](https://github.com/siemens/element/commit/fdba859c7531725c8c0b175baa744c1307c9c697))

# [48.7.0](https://github.com/siemens/element/compare/v48.6.0...v48.7.0) (2025-12-10)


### Features

* **chat-messages:** allow asterisk lists and simple images for markdown renderer ([7559fce](https://github.com/siemens/element/commit/7559fce7528406ce7692bbdee978cb1f0832d101))
* **typeahead:** introduce experimental create option ([a2b2ae9](https://github.com/siemens/element/commit/a2b2ae903639c946eb3e9d83735c16c0b0caf2cd))


### Bug Fixes

* **charts/cartesian:** confine tooltip for cartesian ([f3dc55f](https://github.com/siemens/element/commit/f3dc55f0c5045d9f90445ceb4889d4ea3dd28c9f))
* **datatable:** support compatibility with datatable v22 ([bedc4ec](https://github.com/siemens/element/commit/bedc4ec9290a2845846f873d5cfa0ecda070ac1b))
* **loading-spinner:** should work in zoneless environment ([09b6530](https://github.com/siemens/element/commit/09b6530ed87a3077ce785888dfd2bbcaf415b1b8))

# [48.6.0](https://github.com/siemens/element/compare/v48.5.2...v48.6.0) (2025-12-02)


### Features

* **datatable:** support @siemens/ngx-datatable@25 ([c89d4f6](https://github.com/siemens/element/commit/c89d4f64a66356cf0edd335b6ec984a18a6d2837))
* **microchart-line:** add area support ([de15e4d](https://github.com/siemens/element/commit/de15e4d92351760c796481e868715ce2bcf3b8bd))


### Bug Fixes

* **icon:** don't use hardcoded id on svg ([8b0792f](https://github.com/siemens/element/commit/8b0792f2f148852a208e368c5e93d8f8e4f6f45d))
* **microchart-line:** fix gradient ID not unique ([0a1ceb0](https://github.com/siemens/element/commit/0a1ceb0e399c6d7a96086d21e1b9d922da27e69f))
* **schematics:** ignore dot files and node_modules in directory traversal ([b97e4ce](https://github.com/siemens/element/commit/b97e4ce08b9bfbfe1a21389d8b76911ace468cee))
* **schematics:** remove simpl-element-ng token from scss files and support single and double quotes ([8500e73](https://github.com/siemens/element/commit/8500e73332402a437c88313c2ce8cf3660bd0115))
* **summary-chip:** make value attribute optional ([ea69015](https://github.com/siemens/element/commit/ea6901550d7666715cd54b4ce1fec07268a3b3b2))

## [48.5.2](https://github.com/siemens/element/compare/v48.5.1...v48.5.2) (2025-11-26)


### Bug Fixes

* **map:** avoid TypeError when clicking point without handler ([b8f36b4](https://github.com/siemens/element/commit/b8f36b4a08a4a08e65f13a0ede586afb713602f8))
* **schematics:** scss migration should not modify node_modules ([e521c20](https://github.com/siemens/element/commit/e521c20d4e28e6546551f614cc3a081128b3e4bf))
* **translate-ng:** prevent unwanted import of ngx-translate ([d8a636c](https://github.com/siemens/element/commit/d8a636ca064d61ef1e5d651163787a277a49891a))

## [48.5.1](https://github.com/siemens/element/compare/v48.5.0...v48.5.1) (2025-11-26)


### Bug Fixes

* **application-header:** replace ngx-translate dependency with element translate pipe ([8a8022c](https://github.com/siemens/element/commit/8a8022c577a07cc550d04988635fb4dd57837d4e))
* **badges:** prevent misaligned icons ([452db9a](https://github.com/siemens/element/commit/452db9a2989819078555fff45d5f1144eb30478e))
* **datepicker:** fix incorrect week numbers ([c84fceb](https://github.com/siemens/element/commit/c84fcebefa21242a8771de4d77eb0ca23a9f79af))
* **schematics:** add symbols in exports as well for NgModule ([ac2fd82](https://github.com/siemens/element/commit/ac2fd82ed756a846a98e9146c049861e2b9c872e))

# [48.5.0](https://github.com/siemens/element/compare/v48.4.0...v48.5.0) (2025-11-24)


### Features

* **schematics:** add mappings for native charts components and module ([fe9fea5](https://github.com/siemens/element/commit/fe9fea58974e0765e4b18df7f53363509c23bd23))


### Bug Fixes

* **application-header:** truncate heading if needed in collapsed mode ([32f270a](https://github.com/siemens/element/commit/32f270a354fa662b8353197945d46ac409849e38))
* **charts/custom-legend:** align symbol spacing with design specs ([778b889](https://github.com/siemens/element/commit/778b8895c0ee9a1d62cc8740a436c2fdda097339))
* **chat-messages:** allow dragging on files to chat-input ([40019e0](https://github.com/siemens/element/commit/40019e09a00215be26d43d24bdc5be53cf35f85c))
* **chat-messages:** allow interrupting with enter ([19112a6](https://github.com/siemens/element/commit/19112a60600fd78f335392c4ac50428774ffb8f5))
* **loading-spinner:** slow down animation isof stopping for reduced-motion ([0c8371c](https://github.com/siemens/element/commit/0c8371c19b8fca74f1690fea453f49feeb3460c7))
* **schematics:** add support for SimplElementNgModule imports and update mappings ([5260687](https://github.com/siemens/element/commit/5260687a91b75b417fa3fd435135e5a303818462))
* **schematics:** add translation mapping in element-ng case and update mappings ([8b9df33](https://github.com/siemens/element/commit/8b9df33ac1a41e18a5c0d57e35dbf9c95964ff69))
* **schematics:** update path imports for cross-platform compatibility and update mapping file ([2e7a2dc](https://github.com/siemens/element/commit/2e7a2dc8b46644ef85a91a3cbf3c67acb53c1a67))


### Performance Improvements

* **dashboards-ng:** optimize lookups ([fb3da90](https://github.com/siemens/element/commit/fb3da90e917cfb41a6f6b6bab0142a97bdd93466))

# [48.4.0](https://github.com/siemens/element/compare/v48.3.0...v48.4.0) (2025-11-13)


### Features

* **chat-messages:** add chat container ([bb5ef0c](https://github.com/siemens/element/commit/bb5ef0c791ac07bc8fa0f2a803eb1e46bed906c0))
* **select:** add template context guard for select actions directive ([d16b4b8](https://github.com/siemens/element/commit/d16b4b8ef4c4f2c75d3f34e0e23fd8ec9439464d))


### Bug Fixes

* **chat-messages:** auto-collapse smaller left-aligned chat-messages ([52cde0a](https://github.com/siemens/element/commit/52cde0a08d21a7ed08494e7e726b26ef98b3d733))
* **datepicker:** add translation key for today button default text ([fb082e5](https://github.com/siemens/element/commit/fb082e5341b09202dae08fcf3e5817ccd8dc4457))
* **schematics:** remove unused imports after action-modal migration ([d79cb07](https://github.com/siemens/element/commit/d79cb07a59165ca99f5eedecdba0688771516268))

# [48.3.0](https://github.com/siemens/element/compare/v48.2.0...v48.3.0) (2025-11-05)


### Features

* **buttons:** introduce button group with sub variants ([bd261ba](https://github.com/siemens/element/commit/bd261bad1913d1f715d393d1287d9283f31c40e8))
* **chat-messages:** add base chat components ([b32133e](https://github.com/siemens/element/commit/b32133ed61024a98a6313511793c4a6109235e90))
* **chat-messages:** add chat input ([0f10739](https://github.com/siemens/element/commit/0f107399f138efefb829176fc8963893f9a4fd27))
* **file-uploader:** provide standalone file-upload directive ([03c2dd1](https://github.com/siemens/element/commit/03c2dd123f5b7e0bb017c2cdc4428e7ca6239864))
* **header-dropdown:** provide account item component ([1b5cd8f](https://github.com/siemens/element/commit/1b5cd8fe0fd986bc3a7e7247d26bf73bb9b18cb4))
* **markdown-renderer:** add markdown renderer and styles ([62666a0](https://github.com/siemens/element/commit/62666a00d44e6e438861863fb8225d4016859359))
* **native-charts/gauge:** add support for label and value formatter ([ec1b1b0](https://github.com/siemens/element/commit/ec1b1b0bc2d3d7f3507cc9174a692a14daefa738))
* **schematics:** implement migration rule for wizard API and add related test files ([4a7f527](https://github.com/siemens/element/commit/4a7f527ac0c13fdfbd8299b417bdd714688dc8dc))
* **schematics:** remove the deprecated API usages in various components ([b9dee69](https://github.com/siemens/element/commit/b9dee69c4ccc293846fcdc239f01d7a3be2b4468))


### Bug Fixes

* **charts/gauge:** align with figma specs ([19d32c9](https://github.com/siemens/element/commit/19d32c970b7b2507709f0eb6764383caa88a556e))
* **ip-input:** shift remaining numbers to the right when inserting in middle of an ipv4 input ([e8db6bd](https://github.com/siemens/element/commit/e8db6bd2d815294ea180bc4f89521d08be24e444))
* **ip-input:** trim leading zeros from IPv4 on focus lost ([d7f0e4f](https://github.com/siemens/element/commit/d7f0e4ff785123e3179484f729f7b55081216ecf))
* **theme:** fix unintended alignment change for icons in card header ([5fc8dc4](https://github.com/siemens/element/commit/5fc8dc4c2e69898b7ef1dbe058e3327ce51d645a))


### DEPRECATIONS

* **accordion:** `SiCollapsiblePanelComponent.colorVariant` input has no effect
    and is deprecated.

* **tree-view:** `siTreeViewItemTemplate` is deprecated in favor of `siTreeViewItem`.

    Currently there are 2 directives `siTreeViewItemTemplate` for providing custom template and `siTreeViewItem` for applying custom directives (e.g cdkDrag) on tree item.

    the `siTreeViewItemTemplate` has 2 main DX problems:

    - Every tree item needs to specify templateName in its json structure.
    - For every unique custom template there needs a separate ng-template with exact mapping of that templateName which doesn't provide type safety.

    Migration Guide:

    Before (deprecated):
    ```html
    <si-tree-view>
      <ng-template siTreeViewItemTemplate="root" let-item>
        <div class="custom-item">Root {{ item.name }}</div>
      </ng-template>
      <ng-template siTreeViewItemTemplate="child" let-item>
        <div class="custom-item">Child {{ item.name }}</div>
      </ng-template>
    </si-tree-view>
    ```

    After (recommended):
    ```html
    <si-tree-view>
      <ng-template siTreeViewItem let-item="treeItem">
        <si-tree-view-item>
          <div class="custom-item">
          @if (item.level === 0) {
            Root {{ item.name }}
          } @else {
            Child {{ item.name }}
          }
          </div>
        </si-tree-view-item>
      </ng-template>
    </si-tree-view>
    ```

* **resize-observer:** `ResizeObserverService._checkAll` method is deprecated without replacement.

# [48.2.0](https://github.com/siemens/element/compare/v48.1.0...v48.2.0) (2025-10-27)


### Features

* **card:** introduce si-action-card component ([7732ec0](https://github.com/siemens/element/commit/7732ec0249235db6368a1130050bebd41d073d62))
* **charts/circle:** support start and end angle ([261ea86](https://github.com/siemens/element/commit/261ea86573ebc7555f66e81223fbe0904ade5292))
* **datatable:** separator line between pinned and scrollable columns ([80e9522](https://github.com/siemens/element/commit/80e95223a8f1a70b72a979e6c1ef301400e132bb))
* **datepicker:** expose form control validation for si-timepicker ([74b95ea](https://github.com/siemens/element/commit/74b95ea3865bb9e4bd574db1fe8610cce3a920a6)), closes [#739](https://github.com/siemens/element/issues/739)
* **datepicker:** show error border on invalid time input ([192104a](https://github.com/siemens/element/commit/192104af3969cf36a8403a601488d9352bdac181)), closes [#739](https://github.com/siemens/element/issues/739)
* **datepicker:** support 12 hours clock for date-ranges ([47b862b](https://github.com/siemens/element/commit/47b862b2d2b491cbff3abf78f0efb3ea5b449f2a))
* **header-dropdown:** add class `header-dropdown-overlay` when rendered as overlay ([1c30d4c](https://github.com/siemens/element/commit/1c30d4ca135b1cff484b26374fc5095507751ebf))
* **micro-line-chart:** support markers ([2f05c49](https://github.com/siemens/element/commit/2f05c49467c464d48217cf7beb46a30efa320a41))
* **migration:** add schematics for simpl to siemens migration ([5b5144d](https://github.com/siemens/element/commit/5b5144dc6a46c4ff4e5d2668338700b68f8d8df5))
* **schematics:** add migration for legacy component updates ([bceb6c8](https://github.com/siemens/element/commit/bceb6c8a6ec150eaeaf0385e7f972c32cd4c5b8d))
* **schematics:** add migration schematic for updating action-modal from v47 to v48 ([4c33b5b](https://github.com/siemens/element/commit/4c33b5b3577dc53292960c836b50914d0aa4f5c1))
* **schematics:** migrate style imports to siemens ([35645bb](https://github.com/siemens/element/commit/35645bba64a6741baaa3a493c35cdee3b1327b6a))
* **search-bar:** translatable aria label for clear button ([0db4cf8](https://github.com/siemens/element/commit/0db4cf88489f29516c93a1e6eb0cdc3b171bbaeb))


### Bug Fixes

* **charts/sankey:** add new `tooltip` input to replace misspelled `toolTip` input ([0ed875e](https://github.com/siemens/element/commit/0ed875ea23a844c570558618f20cb069ad89d276))
* **charts/sunburst:** add new `tooltip` input to replace misspelled `toolTip` input ([eded236](https://github.com/siemens/element/commit/eded236ce133a7f390daef603d136328cfe5836c))
* **dashboard:** ignore icons on screen reader ([06c3a0a](https://github.com/siemens/element/commit/06c3a0a9e0ec6a1f5b368f05d81fc1a471665410))
* **dashboards-ng:** align drag cursor style with figma ([09e3c3e](https://github.com/siemens/element/commit/09e3c3eaf9bc775e87a8033f2ec032afa22cf17c))
* **datepicker:** correct si-timepicker input field validation ([818b9d8](https://github.com/siemens/element/commit/818b9d8fbdd5096fa17e8176dc49c18ef3e9f6e8))
* **element-theme:** update default `$nav-link-color` to `element-text-primary` ([3401ec3](https://github.com/siemens/element/commit/3401ec3419c80e6368b90e65fe06237740598d7f))
* **filtered-search:** visually clear input text in active mode if clear is pressed ([2b51b09](https://github.com/siemens/element/commit/2b51b09797ec2d1a6bbfceb2797e83ef7ffb146e))
* **ip-input:** ensure validation verifies the entire input string ([9fcacb1](https://github.com/siemens/element/commit/9fcacb1ae0661f67b206fb49c9999277e4eb264c))
* **list-details:** align details-header with design specs ([f2cef2f](https://github.com/siemens/element/commit/f2cef2f07d481fbad56cdd08c7d27fbb81012bbb))
* **list-details:** hide empty header ([c75ae23](https://github.com/siemens/element/commit/c75ae23ac27556cccdc826016718bb24e9d8df91))
* **list-details:** ignore icon with screen reader ([b18b63f](https://github.com/siemens/element/commit/b18b63f14450811ad554f83b01aa21e6455260f8))
* **textarea:** align spacing and line height with design specs ([a1b2171](https://github.com/siemens/element/commit/a1b21712f656fcc4da17b390ac0c93a2eccb803c))
* **tooltip:** unsubscribe from observable to avoid memory leaks ([3f05889](https://github.com/siemens/element/commit/3f0588988fb991041400f75b6b12b9d143dc352b))
* **tree-view:** use aria label for expand collapse icons ([d2eacf0](https://github.com/siemens/element/commit/d2eacf0054e34e2e5152804a9083fbaddb67ceab))
* **typeahead:** remove `icon` component if no icon is provided ([5943e8d](https://github.com/siemens/element/commit/5943e8d683d2d6c8bae0044e05913ba660b951f2))


### DEPRECATIONS

* **charts/sunburst:** `SiChartSunburstComponent.toolTip` input is deprecated. Use `SiChartSunburstComponent.tooltip` instead.
* **charts/sankey:** `SiChartSankeyComponent.toolTip` input is deprecated. Use `SiChartSankeyComponent.tooltip` instead.
* **filter-bar:** `Filter.status` and `FilterStatusType` are deprecated as they have no visual effect.

# [48.1.0](https://github.com/siemens/element/compare/v48.0.3...v48.1.0) (2025-09-29)


### Features

* **datepicker:** allow only digits to be entered in si-timepicker ([3de8109](https://github.com/siemens/element/commit/3de81093a01c8e8de5b9b4705918d9f824457155))
* **notification-item:** introduce new component ([ed52f95](https://github.com/siemens/element/commit/ed52f9519c53d82521b7852f8275b9c32886adf1))
* **tabs:** provide canActivate and canDeactivate guards ([1d33374](https://github.com/siemens/element/commit/1d333747278c07e6c7c2924cdd2f13b884c60edd))


### Bug Fixes

* **column-dialog:** align row icons in case of long title ([c7441c2](https://github.com/siemens/element/commit/c7441c252af6bd4e492f6247ed7fd378e5bb526b))
* **dashboard:** consistently translate labels ([bd04c6b](https://github.com/siemens/element/commit/bd04c6b82b405c60f625a88ed1a7e869af326feb))
* **datepicker:** update the AM/PM meridian for 12-hour clock ([9da7f15](https://github.com/siemens/element/commit/9da7f159b2aa71f05264bf8a4414c66e9ce58810))
* **file-uploader:** allow concurrent uploads in auto-upload mode ([fb97873](https://github.com/siemens/element/commit/fb9787305f5d1fd913959cfed4fe02a35c356c24))
* **filtered-search:** filter pill overlay stays open opn focus out scenario ([6571588](https://github.com/siemens/element/commit/65715880a2403472bf8367e04e6d2aeaec6a0240))
* **filtered-search:** handle invalid date ([d9871d6](https://github.com/siemens/element/commit/d9871d6e5eaea6875070f6274efd9009d00c807b))
* **filtered-search:** multi select options should call the lazyValueProvider on input event ([a6e1d05](https://github.com/siemens/element/commit/a6e1d05fbfbc8851625d002ff089ddb9f149e5d6))
* **list-details:** unsubscribe observables to avoid memory leaks ([e0d3c91](https://github.com/siemens/element/commit/e0d3c914cd6038daf538f63f79a9f07195bef335))
* **navbar-vertical-item:** align badge in collapse state correctly ([2acaf4d](https://github.com/siemens/element/commit/2acaf4d58d3455eea96ceb17d5ee69acc3ba3d0c))
* **tabs:** always scroll active tab into view ([d557f9a](https://github.com/siemens/element/commit/d557f9a11206de5ee7a9b1e88be71744e6d122f4)), closes [#772](https://github.com/siemens/element/issues/772)

## [48.0.3](https://github.com/siemens/element/compare/v48.0.2...v48.0.3) (2025-09-10)


### Bug Fixes

* **list-details:** load route details state on initial load ([419a3d1](https://github.com/siemens/element/commit/419a3d145ebc0df13af326544fc4c1fb6a6543db))

## [48.0.2](https://github.com/siemens/element/compare/v48.0.1...v48.0.2) (2025-09-10)


### Bug Fixes

* **microchart-bar:** handle negative values ([3e32a33](https://github.com/siemens/element/commit/3e32a331c4d37a881925b7cedffb8a0badc90453))

## [48.0.1](https://github.com/siemens/element/compare/v48.0.0...v48.0.1) (2025-09-05)


### Bug Fixes

* **card:** show ellipsis on heading text overflow ([2d772a1](https://github.com/siemens/element/commit/2d772a19335fb6397fbea33e3f7f8e67e1bc4007)), closes [#689](https://github.com/siemens/element/issues/689)
* **datatable:** not possible to tab out from table ([9869db1](https://github.com/siemens/element/commit/9869db1fb6217bea9a4c681ef3d11ede7bae57d5))
* **datatable:** use `NgxDatatableConfig` from upstream ([2fb7903](https://github.com/siemens/element/commit/2fb79039af682b1d31e4028790d5010cf5c32f28))
* **icon:** handle undefined icon use case ([7c52855](https://github.com/siemens/element/commit/7c52855e847bb5c7ca2a7c75ddd9a26e5ce42435))
* **modal-dialogs:** update confirmation dialog text and update snapshots ([2d69d63](https://github.com/siemens/element/commit/2d69d63b81c90b55ca49b5df02656d64b1a35336))
* **threshold:** ensure number input and buttons are above other elements ([6d8f3bf](https://github.com/siemens/element/commit/6d8f3bff890c9418b3f0bc00be2faa5764f2a5ba))


### DEPRECATIONS

* **datatable:** `INgxDatatableConfig` is deprecated in favor of upstream `NgxDatatableConfig`.

    Replace `INgxDatatableConfig` imports with `NgxDatatableConfig` from @siemens/ngx-datatable:

    ```ts
    // Before
    import { INgxDatatableConfig } from '@siemens/element-ng/datatable';

    // After
    import { NgxDatatableConfig } from '@siemens/ngx-datatable';
    ```

# [48.0.0](https://github.com/siemens/element/compare/v47.8.0...v48.0.0) (2025-08-26)


### Features

* **angular:** update to Angular 20 ([cf9d3d5](https://github.com/siemens/element/commit/cf9d3d548f5cab5b05bfb1597ca50e1e6f702a89))
* **card:** add support for sub-heading to cards ([183dcab](https://github.com/siemens/element/commit/183dcab9e03aebdcb32a39d9fd2511445b26794d))
* **charts/gauge:** support custom value formatter ([5ea6af2](https://github.com/siemens/element/commit/5ea6af26c09fdb0753c2dfb39e134414d78362bd))
* **copyright-notice:** use the company-name provided by the theme ([fe2fe9f](https://github.com/siemens/element/commit/fe2fe9f0bcf8bb460e9c926c779078999ded48f6))
* **dashboard-toolbar:** add title attribute to edit button ([14afc3c](https://github.com/siemens/element/commit/14afc3cecd758a1ce186f342ccac18920592b982))
* **element-theme:** update to new version of siemens brand package ([59d92a1](https://github.com/siemens/element/commit/59d92a16a7965c4767053fa68ccc1abd9e0e97f1))
* **element-translation-ng:** add `t`-function to locally override $localize ([b2916f4](https://github.com/siemens/element/commit/b2916f4e214fbd7a67c6e2d41e13ba8fc0f2bf86)), closes [#436](https://github.com/siemens/element/issues/436)
* **filtered-search:** align with theme updates ([72f2227](https://github.com/siemens/element/commit/72f22278bdb96a07b36adff7874bf224357c1c97))
* **form:** drop form-item legacy mode ([5d83257](https://github.com/siemens/element/commit/5d83257ac919dc8d62b85e3acd2f0a98c158f3b7))
* **form:** allow overriding of errormessage IDs on custom form controls ([3afbc5a](https://github.com/siemens/element/commit/3afbc5aa27a303b6d37628ff12d2a4488451a69c))
* **form:** support context help button in form-items ([6bd0863](https://github.com/siemens/element/commit/6bd0863a1628018db0a3858b6c3ca74ecf7e69c8)), closes [#511](https://github.com/siemens/element/issues/511)
* **form:** improve visual appearance of long and multiline checkbox and radio labels ([32a18ce](https://github.com/siemens/element/commit/32a18ce9204e16de60736166711b674cbed59fb0))
* **header-dropdown:** remove automatic filled icon when the dropdown is open ([d259942](https://github.com/siemens/element/commit/d25994213e295dbe56c160e82f294e753f5319ef))
* **help-button:** introduce a help button component ([29ff865](https://github.com/siemens/element/commit/29ff865d3a00fac34f27d786e3e897874f4bb4a0))
* **icon:** replace current `si-icon` with `si-icon-next` ([cb06a07](https://github.com/siemens/element/commit/cb06a0793c256cb56c4b945059778e6890792db5))
* **landing-page:** add landing page feature components ([26e0066](https://github.com/siemens/element/commit/26e0066c7ad85def573244434d37a9cf2b1a882d))
* **launchpad:** support `routerLink` for launchpad apps ([bf78c1f](https://github.com/siemens/element/commit/bf78c1f0d444a7bbd7da7e60526f4c8208087703))
* **list-details:** support usage with the Angular router ([4731e77](https://github.com/siemens/element/commit/4731e7717c748eeced6691b886c7ee7acf192eba))
* **maps-ng:** open source maps-ng ([0d70b10](https://github.com/siemens/element/commit/0d70b108cf32167c37d56152c9c81a2e5e512a50))
* **micro-charts:** add micro bar chart ([89e779f](https://github.com/siemens/element/commit/89e779f7603289e465b60f7dbcb22f530e58beb7))
* **micro-charts:** add micro donut chart ([5e29b58](https://github.com/siemens/element/commit/5e29b5867e3a63ea0aa9cb50f04dbc41bb48555d))
* **micro-charts:** add micro line chart ([e7c8429](https://github.com/siemens/element/commit/e7c84298eac5e59a3f73887899e9dbfe630703ce))
* **micro-charts:** add micro progress chart ([e9333dc](https://github.com/siemens/element/commit/e9333dc3107df200ba18422d565b914f5eea3aad))
* **popover:** replace current `siPopover` with `siPopoverNext` ([b96e46f](https://github.com/siemens/element/commit/b96e46fb477f8c054c3ede2b68449c2f30bb4234))
* **search-bar:** align with theme updates ([709aa53](https://github.com/siemens/element/commit/709aa5353e04c895759ba7d4e3e1fef68ac9484c))
* **switch:** align switch label padding with checkboxes ([13cf2f4](https://github.com/siemens/element/commit/13cf2f48e179e90e42336c3dae9ea43bbb1b1c94))
* **tabs:** align with UX specs ([e3280c6](https://github.com/siemens/element/commit/e3280c65807c207a055ce4887d1c817e78f646ca))
* **tabs:** replace current `si-tabs` with `si-tabs-next` ([6fbba15](https://github.com/siemens/element/commit/6fbba150230164cfbd7634d1ac154f98f099fa48))
* **theme:** update critical status colors to use data-orchid palette ([f5e2b3b](https://github.com/siemens/element/commit/f5e2b3b9d496a08d2ed45c11dfece99f8d35fcd7))
* **toast-notification:** support pausing of toast-notification ([eac9bc3](https://github.com/siemens/element/commit/eac9bc3e5b89ddef6f79302a634f1b99e5e87dc4))
* **tooltip:** support template context with tooltip template ([6bfc714](https://github.com/siemens/element/commit/6bfc71415aca6eba7e30184774f0fa00da51a00d))
* **tree-view:** remove `SiTreeViewComponent.disableFilledIcons` input ([97b5aef](https://github.com/siemens/element/commit/97b5aef9f68c4ade7e84a6e046587137eaabbc5b))
* **typography:** update typography definitions to latest Figma ones ([779058e](https://github.com/siemens/element/commit/779058ee3fa5bb69c5db0b581f73a28a716e0833))
* **wizard:** switch to footer navigation as default ([2f07b9c](https://github.com/siemens/element/commit/2f07b9cf534103f59e8a0bff8f37852297772199))


### Bug Fixes

* **accordion:** don't switch to cursor pointer in case of disabled panel ([bebdc16](https://github.com/siemens/element/commit/bebdc164f5bddb4409164e4ac795dd1ec16b01e2))
* **badge:** align default text with design specs ([d96cf0b](https://github.com/siemens/element/commit/d96cf0be24bfd4bd6d713bcc2137b7dadd059175)), closes [#425](https://github.com/siemens/element/issues/425)
* **charts:** title and legend overlap on theme change ([5daabb5](https://github.com/siemens/element/commit/5daabb51460413deb852687710286404f23c645c))
* **circle-status:** correct spacing in aria label generation ([ac59ea3](https://github.com/siemens/element/commit/ac59ea309362906f446ce92b92044cd60ac1d139))
* **datatable:** keep focused row in view when using keyboard ([e0f3af7](https://github.com/siemens/element/commit/e0f3af765c311f2a36512c8cc729decb013524e8))
* **datatable:** prevent overlapping last row on footer ([9a0a9e8](https://github.com/siemens/element/commit/9a0a9e8490b8a21c6fd68bb2b34ababc938bce7c))
* **date-range-filter:** allow empty reference point ([2f7748e](https://github.com/siemens/element/commit/2f7748e4d21aa5e08a79c66fd9e9579e843d0dcc))
* **date-range-filter:** stop automatic advanced mode toggle in input mode ([6337d0a](https://github.com/siemens/element/commit/6337d0a8418cd2c23acf07722321003f60bea86d))
* **form:** ensure default width of si-form-fieldset labels is 16% in horizontal layout ([0f16342](https://github.com/siemens/element/commit/0f16342cf7acdc0d8f1a39217924afb584e54682))
* **formly:** link error messages to custom controls ([1dfb9ee](https://github.com/siemens/element/commit/1dfb9eed4737631388cc1e83e94312f1fa56f71a))
* **formly:** link error messages to input ([11c1b61](https://github.com/siemens/element/commit/11c1b6172e792a474f85738066ee29a58930c9ca))
* **help-button:** don't change color on hover when disabled ([5df4d9f](https://github.com/siemens/element/commit/5df4d9f2ce3261a20ef413db8123a628b88346c1))
* **live-preview:** change initialization order to fix locale change loop ([acf2190](https://github.com/siemens/element/commit/acf21904d3aa16b18097a98aad6948cfb1b8ea52)), closes [#451](https://github.com/siemens/element/issues/451)
* **maps:** use new fonts, fallback to sans-serif ([6b17274](https://github.com/siemens/element/commit/6b17274b980b049c923bb0a2c5b7d917c6045986))
* **navbar-vertical:** support flexible drop down positioning ([24acde0](https://github.com/siemens/element/commit/24acde01a21ac53ba29fbc49b1e48567b6f505b7))
* **search-bar:** do not emit `searchChange` during initialisation ([e2be687](https://github.com/siemens/element/commit/e2be687430c94cf03def060721782c21e775b3bc))
* **select:** announce readonly flag in screen-reader ([ed049b1](https://github.com/siemens/element/commit/ed049b1e519f847b42bb281b91aaa95d4bfd9f3d))
* **status-toggle:** use correct cursor for disabled state ([6cde8c0](https://github.com/siemens/element/commit/6cde8c0ee0886bb1f22df38bd63ccf3da30bb39a))
* **tabs-next:** ensure that the active tab is focussed by default ([2b787fb](https://github.com/siemens/element/commit/2b787fb173e617479c008b856ace989b1676ef14))
* **threshold:** input is not focused after adding step ([6cc6765](https://github.com/siemens/element/commit/6cc6765a99e46c63db13b13b70d6223d67aead00))
* **utilities:** apply correct style for `rounded-end` utility ([295fc49](https://github.com/siemens/element/commit/295fc49568c98092a13ae10e715dded0b0c16860))


### NOTES

* **header-dropdown:** The `si-header-dropdown-item` no longer shows a filled icon when the dropdown is open.
* **theme:** The colors for the "critical" status have changed. If this
    change is not desired, the old colors can be restored using this snippet in the
    application's main `styles.scss`:

    ```scss
    @use '@siemens/element-theme/src/theme/base-colors';

    // load theme here as usual
    @use '@siemens/element-theme/src/theme';
    @use '@siemens/element-ng/element-ng';

    // add overrides
    :root {
      --element-base-critical: #{base-colors.$color-red-100};
      --element-status-critical: #{base-colors.$color-red-900};
      --element-text-critical: #{base-colors.$color-red-700};
    }

    :root.app--dark {
      --element-base-critical: #{base-colors.$color-red-900};
      --element-status-critical: #{base-colors.$color-red-700};
      --element-text-critical: #{base-colors.$color-red-100};
    }
    ```


### BREAKING CHANGES

* **accordion:** Removed `SiAccordionComponent.colorVariant` input without any replacement.
* **action-modal:** Removed `AlertDialogResult`, `EditDiscardDialogResult`, `ConfirmationDialogResult` and `DeleteConfirmationDialogResult` as const objects. Use them only as type.
* **action-modal:** Removed deprecated methods:

    - `SiActionDialogService.showAlertDialog`
    - `SiActionDialogService.showConfirmationDialog`
    - `SiActionDialogService.showEditDiscardDialog`
    - `SiActionDialogService.showDeleteConfirmationDialog`

    Use `SiActionDialogService.showActionDialog` instead.

* **angular:** Angular 20+ is required.
    Follow the Angular update guide to update your app: <https://angular.dev/update-guide?v=19.0-20.0>

* **charts-ng:** The `@siemens/charts-ng` package now requires ECharts version 6.0.0 or higher. Please update your dependencies accordingly. For details on ECharts 6, see: https://github.com/apache/echarts/releases/tag/6.0.0
* **collapsible-panel:** Removed `SiCollapsiblePanelComponent.toggle` output use `SiCollapsiblePanelComponent.panelToggle` instead.
* **dashboards-ng:** gridstack.js v12 is required. To migrate to v12,
    update the package and drop the inclusion of `gridstack-extra.css`
    in `angular.json`

* **datepicker:** Removed `SiDatepickerOverlayComponent.isFocused` and `SiDatepickerOverlayDirective.isFocused` without any replacement.
* **datepicker:** Removed `SiDatepickerOverlayDirective.toggleOverlay` method. Use `SiDatepickerOverlayDirective.showOverlay` or `SiDatepickerOverlayDirective.closeOverlay` methods instead.
* **datepicker:** Removed `SiDateInputDirective.dateInputDebounceTime`, `SiDateRangeComponent .debounceTime` and `SiDatepickerDirective.triggeringInput` inputs without any replacement as they had no effect.
* **element-theme:** The `make-theme` SCSS mixin no longer prefixes
    variables with `element-` hence custom build-time OEM themes have
    to be adapted accordingly, see:
    https://element.siemens.io/architecture/theming/#build-time-custom-theme.

* **filtered-search:** Removed following deprecated inputs:

    - `SiFilteredSearchComponent.showIcon` without any replacement.
    - `SiFilteredSearchComponent.selectedCriteriaIndex`. Instead of preselecting the most relevant option, sort the options by relevance.
    - `SiFilteredSearchComponent.noMatchingCriteriaText` without any replacement.
    - `SiFilteredSearchComponent.submitText`. Use `SiFilteredSearchComponent.submitButtonLabel` instead.
    - `SiFilteredSearchComponent.items`. Use `SiFilteredSearchComponent.itemCountText` instead.

* **form:** Removed deprecated `SiFormContainerComponent.getValidationErrors` method.

    Use the built-in mechanism of the `si-form-item` to show validation errors.
    See: https://element.siemens.io/components/forms-inputs/forms/#error-messages  

* **form:** Removed `SiFormItemComponent.inputId` and `SiFormItemComponent.readonly` inputs without any replacement.
* **form:** Removed `siFormItemControl` directive.

    Replace this directive with either the class form-control or form-check-input:

    ```
    <!-- Before -->
    <input type="checkbox" siFormItemControl>
    <input siFormItemControl>

    <!-- After -->
    <input type="checkbox" class="form-check-input">
    <input class="form-control">
    ```

* **form:** Checkboxes and radio inputs (`<input type="checkbox">` or `<input type="radio">`) must now be wrapped in a `.form-check` container.

    Additionally, when using Bootstrap’s grid system (bs-grid), each `.form-check` must be placed
    inside a `.col-*` element and cannot be a direct child of a `.row`.
    This change is necessary to ensure proper alignment and spacing, especially for long or multiline
    labels.

    Before:

    ```html
    <input type="checkbox" class="form-check-input">
    <label class="form-check-label">Label</label>
    ```

    After:

    ```html
    <div class="form-check">
      <input type="checkbox" class="form-check-input">
      <label class="form-check-label">Label</label>
    </div>
    ```

* **form:** Using multiple form-controls within a single si-form-item is no longer supported.
    Use si-form-fieldset to group multiple si-form-item components.

    Before:

    ```html
    <si-form-item label="Group label">
      <div class="form-check">
        <input type="checkbox" id="check-1" class="form-check-input" [formControl]="check1" />
        <label for="check-1">Label 1</label>
      </div>
      <div class="form-check">
        <input type="checkbox" id="check-2" class="form-check-input" [formControl]="check2" />
        <label for="check-2">Label 2</label>
      </div>
    </si-form-item>
    ```

    After:

    ```html
    <si-form-fieldset label="Group label">
      <si-form-item label="Label 1">
        <input type="checkbox" class="form-check-input" [formControl]="check1" />
      </si-form-item>
      <si-form-item label="Label 2">
        <input type="checkbox" class="form-check-input" [formControl]="check2" />
      </si-form-item>
    </si-form-fieldset>
    ```

* **icon:** The `si-icon` component has been completely re-implemented
    including breaking changes in the API. The main motivation of this change is
    support for SVG icons and to ensure a similar behavior compared to the direct
    use via CSS classes, making icon usage more interchangeable.

    We recommend adjusting your code to the new `si-icon`. Alternatively, you may
    use `si-icon-legacy` to preserve the previous behavior.

    The most notable changes are:
    - Dropped all inputs other than the `icon` input. Use CSS classes instead.
    - Dropped the default size along with the `size` input. Use CSS class `icon`
      to apply the default size via CSS or use any other
      [text size](https://element.siemens.io/fundamentals/typography/#type-styles-classes) class.
    - The content of this component is hidden in the a11y tree. If needed, set
      proper labels e.g. `aria-label="Close"`.
    - Dropped support for stacked icons via inputs. Use HTML and the `icon-stack`
      class to construct layered icons.

    Single colored icons can be converted as follows:

    ```html
    <!-- before -->
    <si-icon icon="element-user" color="text-danger" />
    <!-- after -->
    <si-icon icon="element-user" class="icon text-danger" />
    ```

    **Important:** Previously, the class icon was automatically applied. Unless not needed,
    it must now be applied manually.
    The icon class sets a fixed size of 1.5rem.

    Stacked (composite) icons need to be constructed using HTML.

    ```html
    <!-- before -->
    <si-icon
      icon="element-alarm-background-filled"
      color="status-danger"
      stackedIcon="element-alarm-tick"
      stackedColor="text-secondary"
      size="display-2"
    />

    <!-- after -->
    <span class="icon icon-stack">
      <si-icon class="si-display-lg status-danger" icon="element-alarm-background-filled" />
      <si-icon class="si-display-lg text-secondary" icon="element-alarm-tick" />
    </span>
    ```

    For status icons, the new `si-status-icon` component simplifies usage even more:

    ```html
    <!-- before -->
    <si-icon
    icon="element-circle-filled"
    color="status-danger"
    stackedIcon="element-state-exclamation-mark"
    stackedColor="status-danger-contrast"
    size="display-2"
    />

    <!-- after -->
    <si-status-icon class="si-display-lg" status="danger" />
    ```

* **maps-ng:** The `@siemens/maps-ng` package now requires ol-mapbox-style version 13.1.0 or higher. Please update your dependencies accordingly. For details on ol-mapbox-style 13, see: https://github.com/openlayers/ol-mapbox-style/releases/tag/v13.0.0
* **navbar-vertical:** Removed `SiNavbarVerticalComponent.autoCollapseDelay` input without any replacement.
* **popover:** The `siPopover` directive has been completely re-implemented,
    including breaking changes in the API.
    The main highlight is a complete accessibility support and
    unified interaction.

    The most notable changes are:
    - the triggers opening or closing a popover can no longer be modified
    - instead of having two `shown`/`hidden` events there is one `visibilityChange` event
    - all inputs and outputs are prefixed with `siPopover` to avoid name conflicts
    - a popover always receives the focus on open

    The new popover was already available as a preview via `siPopoverNext` in v47 and is now fully
    replacing the old popover with v48. If you are already using `siPopoverNext`, you can do a simple
    search & replace removing the `next` suffix.

    The "old" popover is still available with via the legacy entrypoint
    `@siemens/element-ng/popover-legacy`.
    Classes and selectors were renamed accordingly:
    - `siPopover` --> `siPopoverLegacy`
    - `SiPopoverDirective` --> `SiPopoverLegacyDirective`
    - `SiPopoverModule` --> `SiPopoverLegacyModule`

    Usually, the migration to new popover is simple.

    If the `trigger` or `outsideClick` was modified, please read the
    [popover documentation](https://element.siemens.io/components/status-notifications/popover/)
    on how to properly use a popover.

    In all other cases, it is sufficient to replace `shown` / `hidden` events with `visibilityChange`
    and prefix all input / outputs with `siPopover`.

* **result-details-list:** Removed `ResultDetailStepState` as object. Use `ResultDetailStepState` as type with direct string values.
* **search-bar:** `SiSearchBarComponent.searchChange` is not emitted during initialisation with `value` input
* **split:** Removed unused `SiSplitPartComponent.headerStatusColor` and `SiSplitPartComponent.headerStatusIconClass` inputs without any replacement.
* **tabs:** The `si-tabs` component has been completely re-implemented
    including breaking changes in the API. The main highlights are enhanced
    accessibility, improved responsive behavior, and Angular router support.

    The most notable changes are:
    - replacing the `selectedIndex` with an `active` input in the `si-tab`
    - dropping `iconAltText` in favor of enforcing `heading`
    - if an icon is provided, the heading is always visually hidden
    - no tab is selected by default
    - dropping `deselect` and `selectedTabIndexChange` in favor of using `activeChange` on the `si-tab`

    The new tabs were already available as a preview via `si-tabs-next` in v47 and are now fully
    replacing the old tabs with v48. If you are already using `si-tabs-next`, you can do a simple
    search & replace removing the `-next` suffix.

    The "old" tabs are still available via legacy entrypoint `@siemens/element-ng/tabs-legacy`.
    Classes and selectors were renamed accordingly:
    - `si-tabset` --> `si-tabset-legacy`
    - `SiTabsetComponent` --> `SiTabsetLegacyComponent`
    - `si-tab` --> `si-tab-legacy`
    - `SiTabComponent` --> `SiTabLegacyComponent`
    - `SiTabModule` --> `SiTabLegacyModule`

    When migrating to the new tabs, we recommend checking whether using the
    [router based approach](https://element.siemens.io/components/layout-navigation/tabs/#tabs-with-angular-router)
    is applicable.

    Otherwise, code needs to be changed to use the new `active` input
    and renaming `iconAltText` to `heading`:

    ```html
    <!-- before -->
    <si-tabset selectedTabIndex="0" (selectedTabIndexChange)="changedTab($event)">
      <si-tab iconAltText="Favorites" icon="element-favorite">...</si-tab>
    </si-tabset>

    <!-- after -->
    <si-tabset>
      <si-tab heading="Favorites" icon="element-favorite" [active]="true" (activeChange)="changedTab($event)">...</si-tab>
    </si-tabset>
    ```

    Please note, the implementation of `changedTab` must also be adjusted.

* **tree-view:** Removed `SiTreeViewComponent.disableFilledIcons` input.

    Tree items no longer show a filled icon on selection.

* **tree-view:** Removed `SiTreeViewComponent.trackByFunction` input which had no effect.
* **typeahead:** Removed `SiTypeaheadDirective.typeaheadOnMultiselectClose` and `SiTypeaheadDirective.typeaheadClosed` output. Use `SiTypeaheadDirective.typeaheadOpenChange` instead.
* **wizard:** The `si-wizard` now has the navigation buttons by default in the footer.

    To restore the old behavior set `SiWizardComponent.inlineNavigation` to `true`:

    ```
    <si-wizard inlineNavigation>
       ...
    </si-wizard>
    ```

* **wizard:** Removed `SiWizardComponent.hasNavigation` input and `SiWizardComponent.cancel` output. Use `SiWizardComponent.hideNavigation` and  `SiWizardComponent.wizardCancel` respectively instead.


### DEPRECATIONS

* **charts/gauge:** Input `labelFormatter` should no longer be used to format the value. Use `valueFormatter` instead.
* **datepicker:** `SiDatepickerComponent.calenderWeekLabel` input is deprecated. Use `SiDatepickerComponent.calendarWeekLabel` instead.
* **element-theme:** All `.si-*` typography utility classes were adapted to match the
    new typography system. Replace the following matches with their new
    counterparts:

    - Instead of `.si-h1-black`, use `.si-h1-bold` instead.
    - Instead of `.si-title-1-bold`, use `.si-h4-bold` instead.
    - Instead of `.si-title-1`, use `.si-h4` instead.
    - Instead of `.si-title-2-bold`, use `.si-h5-bold` instead.
    - Instead of `.si-title-2`, use `.si-h5` instead.
    - Instead of `.si-body-1`, use `.si-body-lg` instead.
    - Instead of `.si-body-2`, use `.si-body` instead.
    - Instead of `.si-display-1`, use `.si-display-xl` instead.
    - Instead of `.si-display-2`, use `.si-display-lg` instead.
    - Instead of `.si-display-3`, use `.si-display-bold` instead.
    - Instead of `.si-display-4`, use `.si-display` instead.

* **element-theme:** All `$si-font-size-*`, `$si-line-height-*`, and `$si-font-weight-*`
    variables were adapted to match the new typography system. Replace the following
    matches with their new counterparts:

    - Instead of `$si-*-h1-black`, use `$si-*-h1-bold` instead.
    - Instead of `$si-*-title-1-bold`, use `$si-*-h4-bold` instead.
    - Instead of `$si-*-title-1`, use `$si-*-h4` instead.
    - Instead of `$si-*-title-2-bold`, use `$si-*-h5-bold` instead.
    - Instead of `$si-*-title-2`, use `$si-*-h5` instead.
    - Instead of `$si-*-body-1`, use `$si-*-body-lg` instead.
    - Instead of `$si-*-body-2`, use `$si-*-body` instead.
    - Instead of `$si-*-caption-1`, use `$si-*-caption` instead.
    - Instead of `$si-*-display-1`, use `$si-*-display-xl` instead.
    - Instead of `$si-*-display-2`, use `$si-*-display-lg` instead.
    - Instead of `$si-*-display-3`, use `$si-*-display-bold` instead.
    - Instead of `$si-*-display-4`, use `$si-*-display` instead.

* **status-counter:** The component `si-icon-status` has been renamed to
    `si-status-counter`. The class name changes from `SiIconStatusComponent`
    to `SiStatusCounterComponent`. The old names still work and will
    be removed in future release.

    To migrate to the new names, change imports from `SiIconStatusComponent`
    or `SiIconStatusModule` to `SiStatusCounterComponent` and replace
    `si-icon-status` with `si-status-counter` in all templates.


# [47.8.0](https://github.com/siemens/element/compare/v47.7.0...v47.8.0) (2025-07-22)


### Features

* **dashboard:** add dashboard ([c4288e4](https://github.com/siemens/element/commit/c4288e412f34682d988a00c087a37a15a89a0a85))
* **dashboards-ng:** add dashboards-ng components ([8c5398c](https://github.com/siemens/element/commit/8c5398c2ec4435d959c57bd3c0489eaa9e1801c8))
* **patterns:** add drag drop patterns ([3ebd6be](https://github.com/siemens/element/commit/3ebd6be46c4e25c72e3ab437d7173253997c832a))
* **themes:** add experimental new tokens for AI patterns ([4719ee2](https://github.com/siemens/element/commit/4719ee27084dcd49f56f1e686c41a3ab5f3e7db1))


### Bug Fixes

* **charts:** empty series name in tooltip ([ad1be3d](https://github.com/siemens/element/commit/ad1be3d34e2ab17303e6004f657210df37a9ec06))
* **datatable:** align group header to match row styles ([00af856](https://github.com/siemens/element/commit/00af8561d2a7968b2663ef1058d906e75a7824b3))
* **photo-upload:** remove padding from the sides when a rounded mask is applied ([6ad9894](https://github.com/siemens/element/commit/6ad9894d457a4a54a7dede1293d792fabd018bcb))
* **select:** match selected item icon size with figma specs ([087bfcb](https://github.com/siemens/element/commit/087bfcbc50d9f6412a06fd4d5fb7e60406acb351))
* **theme:** add missing `base-4` to utility CSS classes ([2407b1c](https://github.com/siemens/element/commit/2407b1c596e4378a2b5405efc6f178fe3a948781))
* **wizard:** update disabled styles to match with figma ([7de558e](https://github.com/siemens/element/commit/7de558e357545c7d67a486ac8af7c6e38ec6727e))

# [47.7.0](https://github.com/siemens/element/compare/v47.6.0...v47.7.0) (2025-07-14)


### Features

* **about:** add about ([86b562a](https://github.com/siemens/element/commit/86b562ae0a7a72536186c5b3412d138c6f9d931e))
* **content-action-bar:** support checkbox items ([9cc6a5f](https://github.com/siemens/element/commit/9cc6a5f1432d412835c23e6f4009252fb09ae10a))
* **landing-page:** add landing page component ([76731fc](https://github.com/siemens/element/commit/76731fcb5c4839041394b67e1ee1e9703821b1c5))
* **translate:** use provider function to create service instances ([b76324c](https://github.com/siemens/element/commit/b76324c12172cb1fa097ab30398b817e82f17a03))


### Bug Fixes

* **translate:** prevent missing $localize errors ([2098eb1](https://github.com/siemens/element/commit/2098eb153214bd034bae588b3278a455814e4f8a))

# [47.6.0](https://github.com/siemens/element/compare/v47.5.0...v47.6.0) (2025-07-08)


### Features

* **breadcrumb-router:** add breadcrumb router component and resolver service ([7a23ea8](https://github.com/siemens/element/commit/7a23ea875b9397eb217bd6f593782ce085b6399a))
* **charts:** add si chart ([76d3e8a](https://github.com/siemens/element/commit/76d3e8a850bb9268ee8d768637dc9fb8cbf8fa36))
* **date-range-filter:** improve layout for smaller screens ([07e2ef8](https://github.com/siemens/element/commit/07e2ef8f7e8c39d007dff36a8cc7fa6d820001ce))
* **main-detail-container:** add main-detail-container ([7171549](https://github.com/siemens/element/commit/717154994a00efcd8c5bb4a16468927a49d7216d))
* **navbar-vertical:** add navbar-vertical ([ade96f8](https://github.com/siemens/element/commit/ade96f8438131bce957f761bb87b5e3ed00e886a))
* **resize-observer:** add emitInitial input to control initial resize emit ([f512259](https://github.com/siemens/element/commit/f512259134f64a2d20a2b692ac5a61edf8fa2592))
* **theme:** add a .text-link class for link in text ([ea7f7a4](https://github.com/siemens/element/commit/ea7f7a4238085949172188b6dff8493b94849e03))
* **theme:** introduce base-4, updated base colors ([0712c41](https://github.com/siemens/element/commit/0712c41c1b0360c60d975a1fc9c1fa9cae54ae80))
* **threshold:** add threshold component with customizable thresholds and validation ([c395815](https://github.com/siemens/element/commit/c39581568dd03878c1debff4a163c3b1dc0551fb))
* **tour:** add tour ([3c4b151](https://github.com/siemens/element/commit/3c4b151fb460bfc3b9a314404b6a1b500a84e114))


### Bug Fixes

* **formly:** add support for placeholder for select ([830608e](https://github.com/siemens/element/commit/830608e45cd4c92547d9e18caaf0021fe31a2068))
* **tabs-next:** calculate scroll container width correctly on load ([b93396d](https://github.com/siemens/element/commit/b93396d9a2476bd5f6d03959b4f257bd24fdf84c))
* **tabs-next:** drop only showing fully visible tabs in responsive mode ([0eb49f6](https://github.com/siemens/element/commit/0eb49f67f7b2dfc7412814ed515b27c575a40923))

# [47.5.0](https://github.com/siemens/element/compare/v47.4.0...v47.5.0) (2025-06-26)


### Features

* **angular:** add support for Angular 20 ([ca6275f](https://github.com/siemens/element/commit/ca6275fcd0799b950f886ed03eee0b542175cc6c))
* **datatable:** add datatable config and interaction ([4134ac1](https://github.com/siemens/element/commit/4134ac1bd04c007a7cab7102b7bffbcc9a35a594))
* **datatable:** support @siemens/datatable 23 ([bd19350](https://github.com/siemens/element/commit/bd193502fc7c2e663fa4b31f3b0bafb0638cc60e))
* **element:** add list-details component ([6b8503b](https://github.com/siemens/element/commit/6b8503bb8e8530a6f11cf862bbf73368dd3da86d))
* **filtered-search:** add filtered search ([766db4b](https://github.com/siemens/element/commit/766db4be88e58830f79b572150c5c91456258e4b))
* **form:** add form examples ([8d217f6](https://github.com/siemens/element/commit/8d217f6593060b88b832e14b6c59a37ca2058fc4))
* **formly:** add formly wrappers and components ([6c4f12f](https://github.com/siemens/element/commit/6c4f12f0cfa74b18299b16666a757b610e66a78b))
* **loading-spinner:** ensure compatibility to Angular CDK 20 ([c236c30](https://github.com/siemens/element/commit/c236c304b3f9696ec0b16fd0b6fa0549d14c772a))
* **modal:** ensure compatibility to Angular CDK 20 ([67382c5](https://github.com/siemens/element/commit/67382c57218ab128188f8e02634f1d68ae0b9570))
* **native-charts:** add native charts ([ec19393](https://github.com/siemens/element/commit/ec193931db2d924d82b3ffff9c1a5bd23ee5fe4c))
* **password-strength:** add option to allow whitespaces ([b18c232](https://github.com/siemens/element/commit/b18c2323d2c68a296c491c49ee118fecde8372d7))
* **password-strength:** allow setting minRequiredPolicies ([776b47c](https://github.com/siemens/element/commit/776b47c99159180e14ed2b65b51dcf51e5c2facd))
* **phone-number:** add phone number ([66589d2](https://github.com/siemens/element/commit/66589d2fc4bed8f1a42c375411817a0d848cd409))
* **result-details-list:** add result details list ([f4842f5](https://github.com/siemens/element/commit/f4842f509859007d6b8c2ac91a99e789495369ee))
* **shadow-root:** add shadow-root ([5e0d1cb](https://github.com/siemens/element/commit/5e0d1cbe297b11d305b3824638ae6e2fc5c977fd))
* **side-panel:** add side-panel ([78a75a0](https://github.com/siemens/element/commit/78a75a01e4e448d64b67c688dfeb8d15cfe70d02))
* **status-bar:** add status bar ([8328095](https://github.com/siemens/element/commit/83280955ca18c0fc286ed09528a1a1076ad835a9))
* **tabs-next:** add si-tabs-next ([a1e87ee](https://github.com/siemens/element/commit/a1e87ee8e0006056d15d6279ef45877e1a6cfbb6))
* **tree-view:** add tree view component ([203edbd](https://github.com/siemens/element/commit/203edbdb1fc6fe8c2dbc689a24cdcfba430e15af))


### Bug Fixes

* **status-icon:** add aria label for status icons ([b202fd7](https://github.com/siemens/element/commit/b202fd76eb8dc67908fb8538ea5ab551ae0cd1b7))
* **wizard:** improve vertical wizard button positioning on small screens ([fa6f486](https://github.com/siemens/element/commit/fa6f4868b92e8a687ccdadce0963470297f5deef))

# [47.4.0](https://github.com/siemens/element/compare/v47.3.0...v47.4.0) (2025-06-20)


### Features

* add photo upload component with cropping functionality ([40c1491](https://github.com/siemens/element/commit/40c149129ff8b0fd04222a94c5b542311d05d657))
* **badge:** introduce critical badge ([8a1f9c0](https://github.com/siemens/element/commit/8a1f9c0f92bcdb0d1256dcbf92b757df74e3350d))
* **breadcrumb:** add breadcrumb component ([a8b3a90](https://github.com/siemens/element/commit/a8b3a9055eda88346795f1034ebaaa7f895f7db9))
* **card:** add card component ([bf05edb](https://github.com/siemens/element/commit/bf05edbbe1c2bfeb87af06bd92da5590b3c8be7e))
* **card:** introduce critical accent ([69cf124](https://github.com/siemens/element/commit/69cf1247a2fbfd2e406213817d744f9a71ccc4cb))
* **circle-status:** add circle status component ([5448a6f](https://github.com/siemens/element/commit/5448a6f9b255e17ed014ee383b41b88067419e3d))
* **column-selection-dialog:** add column selection dialog ([85bb1fc](https://github.com/siemens/element/commit/85bb1fcebea5466dabcb2dd3d1b52b40bbb60710))
* **common:** move caution and critical to the base status types ([e7eed49](https://github.com/siemens/element/commit/e7eed492fb4a7355792624c5ebb1791b0afa6246))
* **date-range-filter:** add date range filter component ([798dcd0](https://github.com/siemens/element/commit/798dcd0953012027f5bef5ddfda82091c8b880b3))
* **datepicker:** add datepicker components and directives ([928b5cc](https://github.com/siemens/element/commit/928b5ccf55ad7ba194e8536a626d0dab8051a865))
* **electron-titlebar:** add electron titlebar component ([1f53bb5](https://github.com/siemens/element/commit/1f53bb5f1718ebd1f317907007adaba8580a41ca))
* **file-uploader:** add file uploader ([afea528](https://github.com/siemens/element/commit/afea528219b9a3b02d0b562bb2d0988f6cf28baf))
* **filter-bar:** add filter bar ([55b2c14](https://github.com/siemens/element/commit/55b2c14875380fc6a127fc243f492e6b22a60513))
* **info-page:** add info page component ([89aeb11](https://github.com/siemens/element/commit/89aeb11458798c0af9da8865df6d1babbcedfb49))
* **inline-notification:** introduce critical notification ([c741a52](https://github.com/siemens/element/commit/c741a5208f92f77eae87bbfb5644d131194581d2))
* **ip-input:** implement IPv4 and IPv6 input directives with validation and masking ([fc94b0d](https://github.com/siemens/element/commit/fc94b0d1e6e6887b59c24d61fa754f638c44d2c9))
* **localization:** add localization service and related components ([609f67c](https://github.com/siemens/element/commit/609f67c42cc5c0259e09e105c331bc395c1cc5c7))
* **search-bar:** add search bar ([ca68d76](https://github.com/siemens/element/commit/ca68d768ae58dbb6260155723ca6ea7127c2fe4a))
* **slider:** add slider ([7d07906](https://github.com/siemens/element/commit/7d079068b63c5695b3356edb4202aa2dd3f9b886))
* **sort-bar:** add sort bar component with sorting functionality and documentation ([9fc833d](https://github.com/siemens/element/commit/9fc833de670261191b217e943d3df552762fbd26))
* **split:** add split ([b78f847](https://github.com/siemens/element/commit/b78f847799ad28abaf296d6aa1e2a202c0b20b57))
* **status-toggle:** add status toggle ([c60fc38](https://github.com/siemens/element/commit/c60fc38d632361c846f30d40e7fede8dcefff843))
* **system-banner:** add system banner ([fefc1ee](https://github.com/siemens/element/commit/fefc1ee3ce6baedfd79ce8a9aacde1ef89728835))
* **tabs:** add tabs component ([bbd73d5](https://github.com/siemens/element/commit/bbd73d576e528d714cf41f6a7a23f798679f5a4c))
* **theme:** introduce text-critical token ([11ef127](https://github.com/siemens/element/commit/11ef127ceac43cc3b32aee89a4037f66bc911267))
* **unauthorized-page:** add unauthorized page component ([96ce204](https://github.com/siemens/element/commit/96ce204ec8f656d05a63d307d8ab42109b10a4c9))

# [47.3.0](https://github.com/siemens/element/compare/v47.2.0...v47.3.0) (2025-06-10)


### Features

* **autocomplete:** add autocomplete directives and module ([a478cd6](https://github.com/siemens/element/commit/a478cd61ef3c456f722afd23d8da6fdcefccbab0))
* **badges:** badges with icons and emphasis ([175b375](https://github.com/siemens/element/commit/175b375cd3b30fcb92e2cbc6d2e2782f0c42ba0a))
* **content-action-bar:** add content action bar component ([06de114](https://github.com/siemens/element/commit/06de114e51f8a5605044bb220d59463e6a19a058))
* **forms:** add si-form ([d771de6](https://github.com/siemens/element/commit/d771de6c973e10693ad7b2dcb0f742e3ae4f4083))
* **icon-status:** add icon status component with styling and examples ([e2cdd3f](https://github.com/siemens/element/commit/e2cdd3f47baf6a3982f748af9c8616754bec1ecf))
* **input:** add radio, checkbox,switch input type and textarea ([2df0b9d](https://github.com/siemens/element/commit/2df0b9d511e4b9ae4cd2503c91a9de10a3abc2a1))
* **language-switcher:** add language switcher component ([032b8c2](https://github.com/siemens/element/commit/032b8c22fd7d891819ffa19a999bd57aa19725f2))
* **launchpad:** add tokens for application icon color/background ([d31db92](https://github.com/siemens/element/commit/d31db9247db4415580cd37b31cf090f296fc2482))
* **number-input:** add number input ([bcadbe7](https://github.com/siemens/element/commit/bcadbe7d939debd3b460c963a3d8115187660b59))
* **password-strength:** add password strength component with validation and UI integration ([19a38fb](https://github.com/siemens/element/commit/19a38fb505f33627e3a13166a214172999ab8d7a))
* **pills-input:** add pills Input component ([af0486d](https://github.com/siemens/element/commit/af0486dd0019028aa65053f905808d586dbecaee))
* **popover-next:** add si-popover-next component with directives and templates ([291ca35](https://github.com/siemens/element/commit/291ca359d6e25f6aafd1938058f6afbee6233f88))
* **popover:** add popover component ([87312d3](https://github.com/siemens/element/commit/87312d3b1613713516eaac9ec9c5e71342bb0509))
* **progress-bar:** add progress bar component with dynamic functionality ([b6c5405](https://github.com/siemens/element/commit/b6c5405619cb27f273dc01749fcec6f4995d3f19))
* **progress-bar:** add progress bar component with dynamic functionality ([12051f8](https://github.com/siemens/element/commit/12051f828f2361b0338f02c350f8912049f26ad6))
* **select:** add select component with multi-select and filtering capabilities ([c1a1837](https://github.com/siemens/element/commit/c1a1837cebae31831258e72f4f989a56ab8ff0a1))
* **select:** add support for stacked icons ([9c6f052](https://github.com/siemens/element/commit/9c6f05289341f83061fe9155c94fb8741f39334b))
* **summary-widget:** add summary widget ([44a540c](https://github.com/siemens/element/commit/44a540cbe32255e926c4a2aa16db7076311abe87))
* **theme:** introduce base-critical token and class ([a7692e7](https://github.com/siemens/element/commit/a7692e7c5165cdf3af13bdebd686c670dee408c5))
* **toast-notification:** add toast notification component and service ([70f23b5](https://github.com/siemens/element/commit/70f23b5aa3828cdcd9d01513d9cd5d6b5e0e9d69))
* **typeahead:** add typeahead directive and components ([754a60e](https://github.com/siemens/element/commit/754a60ea0f3c06d5e9fcbd75fd641b72dd4d6bf0))
* **wizard:** add wizard component with dynamic steps and navigation ([944c13b](https://github.com/siemens/element/commit/944c13b32ec6798a5a7cb5c9384a4da8f115350c))


### Bug Fixes

* **live-previewer:** make initialization more reliable ([3219d17](https://github.com/siemens/element/commit/3219d1701901c13eb19bf8a39c4ed047767b6f6a))
* **live-preview:** fix recompile on template change in viewer ([af70347](https://github.com/siemens/element/commit/af703477470c9142cfb959b802fd3fb191bb205a))
* **tsdoc:** add default ref ([ef9377d](https://github.com/siemens/element/commit/ef9377d056dc06ad4075ab7688b59ba4cc5d3335))

# [47.2.0](https://github.com/siemens/element/compare/v47.1.0...v47.2.0) (2025-05-28)


### Features

* **accordion:** add accordion ([6115492](https://github.com/siemens/element/commit/61154926a2f389336bbb8761a2195300a035871d))
* **action-modal:** add action modal service and components ([ac54c88](https://github.com/siemens/element/commit/ac54c88a7b962403ada2007579aaa008213be9ec))
* **auto-collapsable-list:** add auto-collapsable list components and directives ([95c27fe](https://github.com/siemens/element/commit/95c27fe604f419faa7f9eeb7f6115ead6163a1d9))
* **color-picker:** add color picker ([1811d08](https://github.com/siemens/element/commit/1811d086d68f3fde73cd6a88cdf6e2023e15b1e0))
* **connection-strength:** add connection strength ([50b746e](https://github.com/siemens/element/commit/50b746ed5aab808b2106d5eeac637200f485e08c))
* **copyright-notice:** introduce copyright notice ([c053f5f](https://github.com/siemens/element/commit/c053f5fe767d9b9ed11f747825029c83db79133a))
* **empty-state:** add empty state ([7b382af](https://github.com/siemens/element/commit/7b382af636d9fb7e84df8ef96be728883442ba45))
* **footer:** add footer component ([4b14465](https://github.com/siemens/element/commit/4b14465f1f911d952ed5c0217910574ae1d26222))
* **inline-notification:** add inline notification ([592c7b9](https://github.com/siemens/element/commit/592c7b9cb04e5b3a608bdb5dc1322520f8a6ab3f))
* **loading-spinner:** add loading spinner component ([ec94faa](https://github.com/siemens/element/commit/ec94faabe2d754dcea0185d29283daba8aaef2af))
* **menu:** add menu component ([27020af](https://github.com/siemens/element/commit/27020af0dedccf68118164a2b86ee343bf565363))
* **modal:** add modal component ([2c05627](https://github.com/siemens/element/commit/2c056275832d54fd9ee483859f9987c831becd7d))
* **pagination:** add pagination component ([6cadaba](https://github.com/siemens/element/commit/6cadabad1018baf830b3bc63301b65b39c31e1d9))
* **password-toggle:** add password toggle component ([6f9b405](https://github.com/siemens/element/commit/6f9b4057ea1823c13b817153b2cff5921350e9a8))
* **summary-chip:** add summary chip ([7f6d187](https://github.com/siemens/element/commit/7f6d187c539a041a7358616ca211d0ca335e3141))
* **tooltip:** add tooltip component ([151809b](https://github.com/siemens/element/commit/151809bf3c48167b92cb5654890586173e77883c))


### Bug Fixes

* **examples:** update navbar examples to use element prefix ([92b0ee7](https://github.com/siemens/element/commit/92b0ee7e1dc0c52a4febe80b12e4720efb461b6b))
* **live-preview:** automatic dark/light theme for overview ([31d0376](https://github.com/siemens/element/commit/31d0376ac5f90d3a5dc2c34928890427d2ed9f01))

# [47.1.0](https://github.com/siemens/element/compare/v47.0.0...v47.1.0) (2025-05-21)


### Bug Fixes

* **application-header:** announce logo text in Safari / VoiceOver ([71d02a7](https://github.com/siemens/element/commit/71d02a70f322ca9e3f00b9e2f8c8cddbdd87af3b))
* **datatable:** respect content 100% width ([c0fa7fc](https://github.com/siemens/element/commit/c0fa7fc7d9e40e6a5b42dec727c208fa62c1b697))
* **live-preview:** accept legacy component loader import ([452cd56](https://github.com/siemens/element/commit/452cd5644607b9319024590e3992250bc35315d1))
* **theme:** fix card spacing for focus outline ([ec3d92f](https://github.com/siemens/element/commit/ec3d92f9fc8393a6ca2ba126894e7a9f74c1116f))


### Features

* **element-translation-ng:** move key extraction CLI into a separate package ([3c5cd72](https://github.com/siemens/element/commit/3c5cd72be1fb23fc245ee60e2e110b5d340221b5))
* **icon:** introduce status icon ([5ce6727](https://github.com/siemens/element/commit/5ce67276ee0ca42c9056ce466bf80f256e4c3df3))
* **icon:** support stacking in template with si-icon ([87d2a02](https://github.com/siemens/element/commit/87d2a022d349188bbe78d766e1a640c1a8c48c05))
* **navbar:** add legacy navbar primary ([a62fe11](https://github.com/siemens/element/commit/a62fe1192b43304aaa58ac3513176303fed4e347))
* **typography:** add title bold styles ([34c16ff](https://github.com/siemens/element/commit/34c16ffc53128242d2108ded36cbb1e1cfca4a9b))

# [47.0.0](https://github.com/siemens/element/compare/v46.0.0...v47.0.0) (2025-05-19)


### Build System

* harmonize package versions to 47.0.0 ([6b088b5](https://github.com/siemens/element/commit/6b088b5700793acb420b2142f661d10c2e825a39))


### BREAKING CHANGES

* Set the correct version in every package.

(function (wp) {
    const { registerBlockType } = wp.blocks;
    const { createElement: el, Fragment } = wp.element;
    const { useBlockProps, InspectorControls, RichText } = wp.blockEditor;
    const { PanelBody, Button, TextControl, SelectControl } = wp.components;

    const MAX_TABS = 6;
    const MIN_TABS = 2;

    registerBlockType('taapr/tabs', {

        edit: function (props) {
            const { attributes, setAttributes } = props;
            const { tabs, reveal, label } = attributes;
            const blockProps = useBlockProps();

            function updateTab(index, field, value) {
                setAttributes({
                    tabs: tabs.map((tab, i) => i === index ? Object.assign({}, tab, { [field]: value }) : tab)
                });
            }

            function addTab() {
                if (tabs.length >= MAX_TABS) return;
                setAttributes({ tabs: tabs.concat([{ title: '', text: '' }]) });
            }

            function removeTab(index) {
                if (tabs.length <= MIN_TABS) return;
                setAttributes({ tabs: tabs.filter((_, i) => i !== index) });
            }

            function moveTab(index, direction) {
                const target = index + direction;
                if (target < 0 || target >= tabs.length) return;
                const next = tabs.slice();
                const tmp = next[index];
                next[index] = next[target];
                next[target] = tmp;
                setAttributes({ tabs: next });
            }

            return el(Fragment, null,

                el(InspectorControls, null,
                    el(PanelBody, { title: 'Tab Settings', initialOpen: true },
                        el(TextControl, {
                            label: 'Accessibility label (aria-label)',
                            value: label,
                            onChange: (value) => setAttributes({ label: value }),
                            __nextHasNoMarginBottom: true
                        }),
                        el(SelectControl, {
                            label: 'Reveal text',
                            value: reveal,
                            options: [
                                { label: 'By lines', value: 'lines' },
                                { label: 'By words', value: 'words' },
                                { label: 'By characters', value: 'chars' }
                            ],
                            onChange: (value) => setAttributes({ reveal: value }),
                            __nextHasNoMarginBottom: true
                        })
                    )
                ),

                el('div', blockProps,
                    tabs.map((tab, index) =>
                        el('div', {
                            key: index,
                            style: { border: '1px solid #ddd', padding: '12px', marginBottom: '12px', borderRadius: '2px' }
                            },
                            el('div', { style: { display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '8px' } },
                                el('strong', { style: { flex: 1 } }, 'Tab ' + (index + 1)),
                                el(Button, { icon: 'arrow-up-alt2', label: 'Move up', disabled: index === 0, onClick: () => moveTab(index, -1) }),
                                el(Button, { icon: 'arrow-down-alt2', label: 'Move down', disabled: index === tabs.length - 1, onClick: () => moveTab(index, 1) }),
                                el(Button, { icon: 'trash', label: 'Remove', isDestructive: true, disabled: tabs.length <= MIN_TABS, onClick: () => removeTab(index) })
                            ),
                            el(RichText, {
                                tagName: 'p',
                                value: tab.title,
                                allowedFormats: [],
                                placeholder: 'Tab title',
                                style: { fontWeight: 600, margin: '0 0 8px' },
                                onChange: (value) => updateTab(index, 'title', value)
                            }),
                            el(RichText, {
                                tagName: 'p',
                                value: tab.text,
                                allowedFormats: ['core/bold', 'core/italic', 'core/link'],
                                placeholder: 'Tab text (Shift + Enter for line break)',
                                style: { margin: 0 },
                                onChange: (value) => updateTab(index, 'text', value)
                            })
                        )
                    ),
                    el(Button, {
                        variant: 'secondary',
                        disabled: tabs.length >= MAX_TABS,
                        onClick: addTab
                    }, 'Add tab')
                )
            );
        },

        save: function () {
            return null; // bloque dinámico: lo genera render.php
        }
    });
})(window.wp);
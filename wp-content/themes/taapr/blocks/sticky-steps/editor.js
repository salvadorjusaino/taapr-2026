(function (wp) {
    const { registerBlockType } = wp.blocks;
    const { createElement: el, Fragment } = wp.element;
    const { useBlockProps, InspectorControls, RichText } = wp.blockEditor;
    const { PanelBody, Button, TextControl, SelectControl } = wp.components;

    const MAX_STEPS = 99;
    const MIN_STEPS = 2;

    registerBlockType('taapr/sticky-steps', {

        edit: function (props) {
            const { attributes, setAttributes } = props;
            const { steps, reveal, label, subtitle, textLarge } = attributes;
            const blockProps = useBlockProps();

            function updateStep(index, field, value) {
                setAttributes({
                    steps: steps.map((tab, i) => i === index ? Object.assign({}, tab, { [field]: value }) : tab)
                });
            }

            function addStep() {
                if (steps.length >= MAX_STEPS) return;
                setAttributes({ steps: steps.concat([{ title: '', text: '' }]) });
            }

            function removeStep(index) {
                if (steps.length <= MIN_STEPS) return;
                setAttributes({ steps: steps.filter((_, i) => i !== index) });
            }

            function moveStep(index, direction) {
                const target = index + direction;
                if (target < 0 || target >= steps.length) return;
                const next = steps.slice();
                const tmp = next[index];
                next[index] = next[target];
                next[target] = tmp;
                setAttributes({ steps: next });
            }

            return el(Fragment, null,

                el(InspectorControls, null,
                    el(PanelBody, { title: 'Sticky Steps Settings', initialOpen: true },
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
                    el('div', {
                        style: { border: '1px solid #ddd', padding: '12px', marginBottom: '12px', borderRadius: '2px' }
                    },
                        el('strong', { style: { display: 'block', marginBottom: '8px' } }, 'Intro'),
                        el(RichText, {
                            tagName: 'p',
                            value: subtitle,
                            allowedFormats: [],
                            placeholder: 'Subtitle',
                            style: { textTransform: 'uppercase', fontSize: '10px', letterSpacing: '0.04em', margin: '0 0 8px' },
                            onChange: (value) => setAttributes({ subtitle: value })
                        }),
                        el(RichText, {
                            tagName: 'p',
                            value: textLarge,
                            allowedFormats: ['core/bold', 'core/italic', 'core/link'],
                            placeholder: 'Text large',
                            style: { fontSize: '20px', lineHeight: '1.3', margin: 0 },
                            onChange: (value) => setAttributes({ textLarge: value })
                        })
                    ),

                    steps.map((tab, index) =>
                        el('div', {
                            key: index,
                            style: { border: '1px solid #ddd', padding: '12px', marginBottom: '12px', borderRadius: '2px' }
                        },
                            el('div', { style: { display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '8px' } },
                                el('strong', { style: { flex: 1 } }, 'Step ' + (index + 1)),
                                el(Button, { icon: 'arrow-up-alt2', label: 'Move up', disabled: index === 0, onClick: () => moveStep(index, -1) }),
                                el(Button, { icon: 'arrow-down-alt2', label: 'Move down', disabled: index === steps.length - 1, onClick: () => moveStep(index, 1) }),
                                el(Button, { icon: 'trash', label: 'Remove', isDestructive: true, disabled: steps.length <= MIN_STEPS, onClick: () => removeStep(index) })
                            ),
                            el(RichText, {
                                tagName: 'p',
                                value: tab.title,
                                allowedFormats: [],
                                placeholder: 'Step title',
                                style: { fontWeight: 600, margin: '0 0 8px' },
                                onChange: (value) => updateStep(index, 'title', value)
                            }),
                            el(RichText, {
                                tagName: 'p',
                                value: tab.text,
                                allowedFormats: ['core/bold', 'core/italic', 'core/link'],
                                placeholder: 'Step text (Shift + Enter for line break)',
                                style: { margin: 0 },
                                onChange: (value) => updateStep(index, 'text', value)
                            })
                        )
                    ),
                    el(Button, {
                        variant: 'secondary',
                        disabled: steps.length >= MAX_STEPS,
                        onClick: addStep
                    }, 'Add step')
                )
            );
        },

        save: function () {
            return null; // dynamic block: rendered via render.php
        }
    });
})(window.wp);
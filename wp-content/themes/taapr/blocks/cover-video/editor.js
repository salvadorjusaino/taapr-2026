(function (wp) {
    const { registerBlockType } = wp.blocks;
    const { createElement: el, Fragment } = wp.element;
    const { useBlockProps, InspectorControls, MediaUpload, MediaUploadCheck, InnerBlocks } = wp.blockEditor;
    const { PanelBody, Button, TextControl, ToggleControl, RangeControl } = wp.components;

    registerBlockType('taapr/cover-video', {

        edit: function (props) {
            const { attributes, setAttributes } = props;

            const blockProps = useBlockProps({
                className: 'video-cover',
                style: {
                    position: 'relative',
                    minHeight: '60vh',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: attributes.posterUrl
                        ? 'center / cover no-repeat url(' + attributes.posterUrl + ')'
                        : '#373737',
                    color: '#fff'
                }
            });

            return el(Fragment, null,

                el(InspectorControls, null,

                    el(PanelBody, { title: 'Video', initialOpen: true },
                        el(MediaUploadCheck, null,
                            el(MediaUpload, {
                                allowedTypes: ['video'],
                                value: attributes.videoId,
                                onSelect: (media) => setAttributes({ videoUrl: media.url, videoId: media.id }),
                                render: ({ open }) => el(Button, { variant: 'secondary', onClick: open },
                                    attributes.videoUrl ? 'Cambiar video' : 'Elegir video de Medios')
                            })
                        ),
                        attributes.videoUrl && el('p', { style: { wordBreak: 'break-all', fontSize: '12px' } }, attributes.videoUrl),
                        el(ToggleControl, {
                            label: 'Reproducir automáticamente (silenciado)',
                            checked: attributes.autoplay,
                            onChange: (value) => setAttributes({ autoplay: value })
                        }),
                        el(RangeControl, {
                            label: 'Oscurecido (%)',
                            value: attributes.dim,
                            min: 0,
                            max: 80,
                            onChange: (value) => setAttributes({ dim: value })
                        })
                    ),

                    el(PanelBody, { title: 'Imagen de carga (poster)', initialOpen: true },
                        el(MediaUploadCheck, null,
                            el(MediaUpload, {
                                allowedTypes: ['image'],
                                value: attributes.posterId,
                                onSelect: (media) => setAttributes({ posterUrl: media.url, posterId: media.id }),
                                render: ({ open }) => el(Button, { variant: 'secondary', onClick: open },
                                    attributes.posterUrl ? 'Cambiar imagen' : 'Elegir imagen')
                            })
                        ),
                        attributes.posterUrl && el(Button, {
                            variant: 'link',
                            isDestructive: true,
                            onClick: () => setAttributes({ posterUrl: '', posterId: undefined })
                        }, 'Quitar imagen')
                    )
                ),

                el('div', blockProps,
                    el('div', { style: { position: 'relative', width: '100%', padding: '1rem' } },
                        el(InnerBlocks, {
                            template: [['core/heading', { textAlign: 'center', level: 2, placeholder: 'Escribe aquí tu título' }]]
                        })
                    )
                )
            );
        },

        // Bloque dinámico: solo guarda los bloques internos; el resto lo genera render.php
        save: function () {
            return el(InnerBlocks.Content);
        }
    });
})(window.wp);
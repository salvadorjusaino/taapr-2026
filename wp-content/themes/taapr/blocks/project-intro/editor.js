/**
 * Bloque "Project Intro" (JS plano, sin build: usa los globales wp.*).
 *
 * Bloque DINÁMICO: el HTML del front-end lo genera render.php (ver block.json -> "render").
 * Aquí solo vive la interfaz del editor; save() devuelve null.
 *
 * Estructura que pinta render.php (y que imita el editor):
 *   div.project-intro
 *     div.project-intro__inner
 *       h2.project-intro__title            (el nivel h1-h6 se elige en el panel lateral;
 *                                           puede ser un enlace a un post: a.project-intro__title-link)
 *       p.project-intro__tags              (una etiqueta por línea: Shift + Enter)
 *       p.project-intro__description
 */
(function (wp) {
	const { registerBlockType } = wp.blocks;
	const { useBlockProps, RichText, InspectorControls, URLInput } = wp.blockEditor;
	const { Button, PanelBody, SelectControl, ToggleControl, BaseControl } = wp.components;
	const { createElement: el } = wp.element;
	const { __ } = wp.i18n;

	// Ruta de pattern.jpg: está junto a este editor.js. Se saca de la URL del propio script
	// (document.currentScript, o por el id que WordPress da a la etiqueta <script>, o buscándola por ruta).
	function getScriptSrc() {
		if (document.currentScript && document.currentScript.src) {
			return document.currentScript.src;
		}
		const byId = document.getElementById('text-project-intro-editor-script-js');
		if (byId && byId.src) {
			return byId.src;
		}
		const found = Array.prototype.slice.call(document.scripts).filter(function (s) {
			return s.src && s.src.indexOf('/project-intro/editor.js') > -1;
		})[0];
		return found ? found.src : '';
	}
	const SCRIPT_SRC = getScriptSrc();
	const PREVIEW_URL = SCRIPT_SRC ? SCRIPT_SRC.replace(/[?#].*$/, '').replace(/[^/]*$/, '') + 'pattern.jpg' : '';

	const TEXT_FORMATS = ['core/bold', 'core/italic', 'core/link'];
	
	console.log("🔥 ~ TEXT_FORMATS:", TEXT_FORMATS);

	registerBlockType('taapr/project-intro', {
		edit: function Edit(props) {
			// Vista previa del insertador (ver "example" en block.json): se muestra pattern.jpg tal cual
			if (props.attributes.isPreview) {
				return el(
					'div',
					useBlockProps({ className: 'is-inserter-preview' }),
					el('img', { src: PREVIEW_URL, alt: '', style: { display: 'block', width: '100%', height: 'auto' } })
				);
			}

			const { attributes, setAttributes } = props;
			const blockProps = useBlockProps({ className: 'project-intro' });
			const level = [1, 2, 3, 4, 5, 6].indexOf(attributes.titleLevel) > -1 ? attributes.titleLevel : 2;

			return el(
				'div',
				blockProps,
				el(
					InspectorControls,
					null,
					el(
						PanelBody,
						{ title: __('Title', 'taapr'), initialOpen: true },
						el(SelectControl, {
							label: __('Heading level', 'taapr'),
							help: __('Use the level that fits the page outline (usually H2).', 'taapr'),
							value: String(level),
							options: [1, 2, 3, 4, 5, 6].map(function (n) {
								return { label: 'H' + n, value: String(n) };
							}),
							onChange: function (value) {
								setAttributes({ titleLevel: parseInt(value, 10) });
							},
						}),
						// Enlace del título: se busca un post/página por su nombre o se pega una URL
						el(
							BaseControl,
							{
								label: __('Title link', 'taapr'),
								id: 'project-intro-title-url',
								help: __('Search for a post or page, or paste a URL.', 'taapr'),
							},
							el(URLInput, {
								value: attributes.titleUrl || '',
								onChange: function (value) {
									setAttributes({ titleUrl: value });
								},
							})
						),
						attributes.titleUrl
							? el(ToggleControl, {
								label: __('Open in new tab', 'taapr'),
								checked: !!attributes.titleNewTab,
								onChange: function (value) {
									setAttributes({ titleNewTab: !!value });
								},
							})
							: null,
						attributes.titleUrl
							? el(
								Button,
								{
									variant: 'link',
									isDestructive: true,
									onClick: function () {
										setAttributes({ titleUrl: '', titleNewTab: false });
									},
								},
								__('Remove link', 'taapr')
							)
							: null
					)
				),
				el(
					'div',
					{ className: 'project-intro__inner' },
					el(RichText, {
						tagName: 'h' + level,
						className: 'project-intro__title' + (attributes.titleUrl ? ' has-link' : ''),
						value: attributes.title,
						onChange: function (value) {
							setAttributes({ title: value });
						},
						placeholder: __('Project title', 'taapr'),
						allowedFormats: ['core/italic'],
					}),
					el(RichText, {
						tagName: 'p',
						className: 'project-intro__tags',
						value: attributes.tags,
						onChange: function (value) {
							setAttributes({ tags: value });
						},
						placeholder: __('Tags, one per line (Shift + Enter)', 'taapr'),
						allowedFormats: [],
					}),
					el(RichText, {
						tagName: 'p',
						className: 'project-intro__description',
						value: attributes.description,
						onChange: function (value) {
							setAttributes({ description: value });
						},
						placeholder: __('Write a short description of the project…', 'taapr'),
						allowedFormats: TEXT_FORMATS,
					})
				)
			);
		},

		// Bloque dinámico: no se guarda HTML, lo genera render.php
		save: function Save() {
			return null;
		},
	});
})(window.wp);
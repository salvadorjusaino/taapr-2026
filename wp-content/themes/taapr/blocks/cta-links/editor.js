/**
 * Bloque "CTA with Links" (JS plano, sin build: usa los globales wp.*).
 *
 * Bloque DINÁMICO: el HTML del front-end lo genera render.php (ver block.json -> "render").
 * Aquí solo vive la interfaz del editor; save() devuelve null y los enlaces se guardan en
 * el atributo "links": { label, url, newTab }. El texto se edita en el lienzo; la URL, la
 * pestaña nueva, el orden y el borrado de cada enlace están en el panel lateral.
 *
 * Estructura que pinta render.php (y que imita el editor):
 *   div.cta-links
 *     div.cta-links__inner
 *       h2.cta-links__title
 *       p.cta-links__description
 *       ul.cta-links__list
 *         li.cta-links__item > a.cta-links__link  (texto + svg.cta-links__arrow)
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
		const byId = document.getElementById('text-cta-links-editor-script-js');
		if (byId && byId.src) {
			return byId.src;
		}
		const found = Array.prototype.slice.call(document.scripts).filter(function (s) {
			return s.src && s.src.indexOf('/cta-links/editor.js') > -1;
		})[0];
		return found ? found.src : '';
	}
	const SCRIPT_SRC = getScriptSrc();
	const PREVIEW_URL = SCRIPT_SRC ? SCRIPT_SRC.replace(/[?#].*$/, '').replace(/[^/]*$/, '') + 'pattern.jpg' : '';

	const TEXT_FORMATS = ['core/bold', 'core/italic', 'core/link'];

	// Flecha larga y fina (mismo SVG que render.php)
	function arrow() {
		return el(
			'svg',
			{ className: 'cta-links__arrow', viewBox: '0 0 22 7', width: 22, height: 7, 'aria-hidden': 'true', focusable: 'false' },
			el('path', { d: 'M0 3.5h21M17.8.6l3.4 2.9-3.4 2.9', fill: 'none', stroke: 'currentColor', strokeWidth: 1 })
		);
	}

	registerBlockType('taapr/cta-links', {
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
			const blockProps = useBlockProps({ className: 'cta-links' });
			const level = [1, 2, 3, 4, 5, 6].indexOf(attributes.titleLevel) > -1 ? attributes.titleLevel : 2;
			const links = Array.isArray(attributes.links) ? attributes.links : [];

			function setLinks(next) {
				setAttributes({ links: next });
			}

			// Cambia solo un enlace y conserva los demás
			function updateLink(index, changes) {
				setLinks(
					links.map(function (link, i) {
						return i === index ? Object.assign({}, link, changes) : link;
					})
				);
			}

			function removeLink(index) {
				setLinks(links.filter(function (link, i) { return i !== index; }));
			}

			// Mueve un enlace una posición (-1 antes, +1 después)
			function moveLink(index, direction) {
				const target = index + direction;
				if (target < 0 || target >= links.length) {
					return;
				}
				const next = links.slice();
				const moved = next.splice(index, 1)[0];
				next.splice(target, 0, moved);
				setLinks(next);
			}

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
						})
					),
					links.map(function (link, index) {
						return el(
							PanelBody,
							{
								key: index,
								title: __('Link', 'taapr') + ' ' + (index + 1) + (link.label ? ': ' + link.label : ''),
								initialOpen: false,
							},
							el(
								BaseControl,
								{ label: __('URL', 'taapr'), id: 'cta-links-url-' + index },
								el(URLInput, {
									value: link.url || '',
									onChange: function (value) {
										updateLink(index, { url: value });
									},
								})
							),
							el(ToggleControl, {
								label: __('Open in new tab', 'taapr'),
								checked: !!link.newTab,
								onChange: function (value) {
									updateLink(index, { newTab: !!value });
								},
							}),
							el(
								'div',
								{ className: 'cta-links__panel-actions' },
								el(Button, {
									variant: 'secondary',
									size: 'small',
									disabled: index === 0,
									onClick: function () { moveLink(index, -1); },
								}, __('Move up', 'taapr')),
								el(Button, {
									variant: 'secondary',
									size: 'small',
									disabled: index === links.length - 1,
									onClick: function () { moveLink(index, 1); },
								}, __('Move down', 'taapr')),
								el(Button, {
									variant: 'secondary',
									size: 'small',
									isDestructive: true,
									onClick: function () { removeLink(index); },
								}, __('Remove', 'taapr'))
							)
						);
					})
				),
				el(
					'div',
					{ className: 'cta-links__inner' },
					el(RichText, {
						tagName: 'h' + level,
						className: 'cta-links__title',
						value: attributes.title,
						onChange: function (value) {
							setAttributes({ title: value });
						},
						placeholder: __('Let’s work together.', 'taapr'),
						allowedFormats: ['core/italic'],
					}),
					el(RichText, {
						tagName: 'p',
						className: 'cta-links__description',
						value: attributes.description,
						onChange: function (value) {
							setAttributes({ description: value });
						},
						placeholder: __('Write a short description…', 'taapr'),
						allowedFormats: TEXT_FORMATS,
					}),
					el(
						'ul',
						{ className: 'cta-links__list' },
						links.map(function (link, index) {
							return el(
								'li',
								{ key: index, className: 'cta-links__item' },
								el(
									'span',
									{ className: 'cta-links__link' },
									el(RichText, {
										tagName: 'span',
										className: 'cta-links__label',
										value: link.label,
										onChange: function (value) {
											updateLink(index, { label: value });
										},
										placeholder: __('Link text', 'taapr'),
										allowedFormats: [],
									}),
									arrow()
								)
							);
						}),
						el(
							'li',
							{ className: 'cta-links__item cta-links__add' },
							el(
								Button,
								{
									variant: 'secondary',
									size: 'small',
									onClick: function () {
										setLinks(links.concat([{ label: '', url: '', newTab: false }]));
									},
								},
								__('Add link', 'taapr')
							)
						)
					)
				)
			);
		},

		// Bloque dinámico: no se guarda HTML, lo genera render.php
		save: function Save() {
			return null;
		},
	});
})(window.wp);
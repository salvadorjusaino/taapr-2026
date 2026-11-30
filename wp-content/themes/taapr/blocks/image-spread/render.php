<?php
/**
 * Render del bloque "Image Spread" (se carga desde block.json -> "render").
 *
 * Variables que WordPress pone disponibles aquí:
 *   $attributes (array)    atributos: items (hasta dos: imageId, imageUrl, imageAlt, caption)
 *   $content    (string)   contenido interno (este bloque no tiene InnerBlocks)
 *   $block      (WP_Block) instancia del bloque
 */

$items      = ( isset( $attributes['items'] ) && is_array( $attributes['items'] ) ) ? $attributes['items'] : array();

// El caption admite solo el formato básico que permite el editor (negrita, cursiva, links, salto de línea).
$allowed_caption_tags = array(
	'a'      => array(
		'href'   => true,
		'target' => true,
		'rel'    => true,
	),
	'strong' => array(),
	'b'      => array(),
	'em'     => array(),
	'i'      => array(),
	'br'     => array(),
);

// Atributo "sizes": una columna en móvil (~92 % del ancho) y dos columnas de ~46 % desde tablet.
$image_sizes = '(max-width: 767px) 92vw, 46vw';

$figures = '';

foreach ( array_slice( $items, 0, 2 ) as $index => $item ) {
	if ( ! is_array( $item ) ) {
		continue;
	}

	$slot      = $index + 1; // la posición se conserva aunque haya huecos
	$image_id  = isset( $item['imageId'] ) ? absint( $item['imageId'] ) : 0;
	$image_url = isset( $item['imageUrl'] ) ? $item['imageUrl'] : '';
	$image_alt = isset( $item['imageAlt'] ) ? $item['imageAlt'] : '';
	$caption   = isset( $item['caption'] ) ? wp_kses( $item['caption'], $allowed_caption_tags ) : '';
	$image_width  = $image_id ? wp_get_attachment_metadata( $image_id )['width'] : 0;
	$image_height = $image_id ? wp_get_attachment_metadata( $image_id )['height'] : 0;

	// Imagen: con el ID se usa la imagen de la biblioteca (trae srcset y sizes); si no, la URL guardada.
	$image_html = '';
	if ( $image_id ) {
		$image_html = wp_get_attachment_image(
			$image_id,
			'full',
			false,
			array(
				'class'   => 'image-spread__image',
				'alt'     => $image_alt,
				'sizes'   => $image_sizes,
				'loading' => 'lazy',
			)
		);

		$image_html = sprintf(
			'<img class="image-spread__image" width="%s" height="%s" src="%s" alt="%s" loading="lazy" />',
			esc_attr( $image_width ),
			esc_attr( $image_height ),
			esc_url( $image_url ),
			esc_attr( $image_alt )
		);
	}
	if ( ! $image_html && $image_url ) {
		$image_html = sprintf(
			'<img class="image-spread__image" src="%s" alt="%s" loading="lazy" />',
			esc_url( $image_url ),
			esc_attr( $image_alt )
		);
	}

	$has_caption = ( '' !== trim( wp_strip_all_tags( $caption ) ) );

	// Un elemento sin imagen ni caption no se pinta.
	if ( ! $image_html && ! $has_caption ) {
		continue;
	}

	ob_start();
	?>
	<figure class="image-spread__item image-spread__item--<?php echo (int) $slot; ?>">
		<?php if ( $image_html ) : ?>
			<div class="image-spread__media">
				<?php echo $image_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			</div>
		<?php endif; ?>

		<?php if ( $has_caption ) : ?>
			<figcaption class="image-spread__caption"><?php echo $caption; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></figcaption>
		<?php endif; ?>
	</figure>
	<?php
	$figures .= ob_get_clean();
}

// Sin nada que mostrar no se pinta el bloque.
if ( '' === $figures ) {
	return;
}

// Añade las clases y estilos del bloque: wp-block-media-image-spread, alignfull, colores, id (anchor)...
$wrapper_attributes = get_block_wrapper_attributes( array( 'class' => 'image-spread' ) );
?>

<div class="wp-block-image-spread">
	<div class="image-spread" <?php // echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>>
		<?php echo $figures; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
	</div>
</div>

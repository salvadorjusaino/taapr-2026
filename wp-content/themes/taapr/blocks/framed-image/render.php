<?php
/**
 * Render del bloque "Framed Image" (se carga desde block.json -> "render").
 *
 * Variables que WordPress pone disponibles aquí:
 *   $attributes (array)    atributos: imageId, imageUrl, imageAlt, caption
 *   $content    (string)   contenido interno (este bloque no tiene InnerBlocks)
 *   $block      (WP_Block) instancia del bloque
 */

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

$caption   = isset( $attributes['caption'] ) ? wp_kses( $attributes['caption'], $allowed_caption_tags ) : '';
$image_id  = isset( $attributes['imageId'] ) ? absint( $attributes['imageId'] ) : 0;
$image_url = isset( $attributes['imageUrl'] ) ? $attributes['imageUrl'] : '';
$image_alt = isset( $attributes['imageAlt'] ) ? $attributes['imageAlt'] : '';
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
			'class'   => 'framed-image__image',
			'alt'     => $image_alt,
			'sizes'   => '(max-width: 767px) 92vw, 83vw', // márgenes laterales: ~4 % en móvil, ~8.9 % en tablet y escritorio
			'loading' => 'lazy',
		)
	);

	$image_html = sprintf(
		'<img class="framed-image__image" width="%s" height="%s" src="%s" alt="%s" loading="lazy" />',
		esc_attr( $image_width ),
		esc_attr( $image_height ),
		esc_url( $image_url ),
		esc_attr( $image_alt )
	);
}
if ( ! $image_html && $image_url ) {
	$image_html = sprintf(
		'<img class="framed-image__image" src="%s" alt="%s" loading="lazy" />',
		esc_url( $image_url ),
		esc_attr( $image_alt )
	);
}

$has_caption = ( '' !== trim( wp_strip_all_tags( $caption ) ) );

// Sin imagen ni caption no se pinta el bloque.
if ( ! $image_html && ! $has_caption ) {
	return;
}

// Añade las clases y estilos del bloque: wp-block-media-framed-image, alignfull, colores, id (anchor)...
$wrapper_attributes = get_block_wrapper_attributes( array( 'class' => 'framed-image' ) );
?>

<div class="wp-block-framed-image">
	<div class="framed-image" <?php // echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>>
		<figure class="framed-image__figure">
			<?php if ( $image_html ) : ?>
				<div class="framed-image__media">
					<?php echo $image_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
				</div>
			<?php endif; ?>

			<?php if ( $has_caption ) : ?>
				<figcaption class="framed-image__caption"><?php echo $caption; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></figcaption>
			<?php endif; ?>
		</figure>
	</div>
</div>

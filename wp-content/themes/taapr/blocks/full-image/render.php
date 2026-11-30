<?php
/**
 * Render del bloque "Full-Width Image" (se carga desde block.json -> "render").
 *
 * Variables que WordPress pone disponibles aquí:
 *   $attributes (array)    atributos del bloque: imageId, imageUrl, imageAlt, caption...
 *   $content    (string)   contenido interno (este bloque no tiene InnerBlocks)
 *   $block      (WP_Block) instancia del bloque
 */

$image_id  = isset( $attributes['imageId'] ) ? absint( $attributes['imageId'] ) : 0;
$image_url = isset( $attributes['imageUrl'] ) ? $attributes['imageUrl'] : '';
$image_alt = isset( $attributes['imageAlt'] ) ? $attributes['imageAlt'] : '';
$caption   = isset( $attributes['caption'] ) ? $attributes['caption'] : '';
$image_width  = $image_id ? wp_get_attachment_metadata( $image_id )['width'] : 0;
$image_height = $image_id ? wp_get_attachment_metadata( $image_id )['height'] : 0;

// El caption admite solo el formato básico que permite el editor (negrita, cursiva, links, salto de línea).
$caption = wp_kses(
	$caption,
	array(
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
	)
);

$has_image   = ( $image_id || $image_url );
$has_caption = ( '' !== trim( wp_strip_all_tags( $caption ) ) );

// Sin imagen ni caption no hay nada que mostrar.
if ( ! $has_image && ! $has_caption ) {
	return;
}

// Imagen: con el ID se usa la imagen de la biblioteca (trae srcset y sizes); si no, la URL guardada.
$image_html = '';
if ( $image_id ) {
	$image_html = wp_get_attachment_image(
		$image_id,
		'full',
		false,
		array(
			'class'   => 'full-image__image',
			'alt'     => $image_alt,
			'sizes'   => '100vw', // el bloque ocupa todo el ancho de la pantalla
			'loading' => 'lazy',
		)
	);

	$image_html = sprintf(
		'<img class="full-image__image" width="%s" height="%s" src="%s" alt="%s" loading="lazy" />',
		esc_attr( $image_width ),
		esc_attr( $image_height ),
		esc_url( $image_url ),
		esc_attr( $image_alt )
	);
}
if ( ! $image_html && $image_url ) {
	$image_html = sprintf(
		'<img class="full-image__image" src="%s" alt="%s" loading="lazy" />',
		esc_url( $image_url ),
		esc_attr( $image_alt )
	);
}

// Añade las clases y estilos del bloque: wp-block-tu-tema-full-image, alignfull, colores, id (anchor)...
$wrapper_attributes = get_block_wrapper_attributes( array( 'class' => 'full-image' ) );
?>

<div class="wp-block-media-full-image">
	<figure class="full-image" <?php // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>>
		<?php if ( $image_html ) : ?>
			<div class="full-image__media">
				<?php echo $image_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			</div>
		<?php endif; ?>

		<?php if ( $has_caption ) : ?>
			<figcaption class="full-image__caption"><?php echo $caption; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></figcaption>
		<?php endif; ?>
	</figure>
</div>
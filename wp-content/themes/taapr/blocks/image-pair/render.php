<?php
/**
 * Render del bloque "Image Pair" (se carga desde block.json -> "render").
 *
 * Variables que WordPress pone disponibles aquí:
 *   $attributes (array)    atributos del bloque: items (hasta dos: imageId, imageUrl, imageAlt, caption)
 *   $content    (string)   contenido interno (este bloque no tiene InnerBlocks)
 *   $block      (WP_Block) instancia del bloque
 */

$items = ( isset( $attributes['items'] ) && is_array( $attributes['items'] ) ) ? $attributes['items'] : array();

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

$figures = '';

foreach ( array_slice( $items, 0, 2 ) as $item ) {
	if ( ! is_array( $item ) ) {
		continue;
	}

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
				'class'   => 'image-pair__image',
				'alt'     => $image_alt,
				'sizes'   => '(max-width: 720px) 100vw, 34vw', // una columna en móvil, ~34% del ancho en escritorio
				'loading' => 'lazy',
			)
		);

		$image_html = sprintf(
			'<img class="image-pair__image" width="%s" height="%s" src="%s" alt="%s" loading="lazy" />',
			esc_attr( $image_width ),
			esc_attr( $image_height ),
			esc_url( $image_url ),
			esc_attr( $image_alt )
		);
	}
	if ( ! $image_html && $image_url ) {
		$image_html = sprintf(
			'<img class="image-pair__image" src="%s" alt="%s" loading="lazy" />',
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
	<figure class="image-pair__item">
		<?php if ( $image_html ) : ?>
			<div class="image-pair__media">
				<?php echo $image_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			</div>
		<?php endif; ?>

		<?php if ( $has_caption ) : ?>
			<figcaption class="image-pair__caption"><?php echo $caption; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></figcaption>
		<?php endif; ?>
	</figure>
	<?php
	$figures .= ob_get_clean();
}

// Sin nada que mostrar no se pinta el bloque.
if ( '' === $figures ) {
	return;
}

// Añade las clases y estilos del bloque: wp-block-media-image-pair, alignfull, colores, id (anchor)...
$wrapper_attributes = get_block_wrapper_attributes( array( 'class' => 'image-pair' ) );
?>

<div class="wp-block-image-pair" <?php //echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>>
	<div class="image-pair">
		<div class="image-pair__inner">
			<?php echo $figures; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
		</div>
	</div>
</div>

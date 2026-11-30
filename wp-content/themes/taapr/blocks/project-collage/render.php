<?php
/**
 * Render del bloque "Project Collage" (se carga desde block.json -> "render").
 *
 * Variables que WordPress pone disponibles aquí:
 *   $attributes (array)    atributos: title, titleLevel, tags, description, items (hasta tres: imageId, imageUrl, imageAlt, caption)
 *   $content    (string)   contenido interno (este bloque no tiene InnerBlocks)
 *   $block      (WP_Block) instancia del bloque
 */

$title_level = isset( $attributes['titleLevel'] ) ? absint( $attributes['titleLevel'] ) : 2;
if ( $title_level < 1 || $title_level > 6 ) {
	$title_level = 2;
}

// Formato básico que permite el editor en cada campo.
$allowed_title_tags = array(
	'em' => array(),
	'i'  => array(),
);
$allowed_tags_tags  = array(
	'br' => array(),
);
$allowed_text_tags  = array(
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

$title_url   = isset( $attributes['titleUrl'] ) ? esc_url( $attributes['titleUrl'] ) : '';
$title_new   = ! empty( $attributes['titleNewTab'] );
$title       = isset( $attributes['title'] ) ? wp_kses( $attributes['title'], $allowed_title_tags ) : '';
$tags        = isset( $attributes['tags'] ) ? wp_kses( $attributes['tags'], $allowed_tags_tags ) : '';
$description = isset( $attributes['description'] ) ? wp_kses( $attributes['description'], $allowed_text_tags ) : '';
$items       = ( isset( $attributes['items'] ) && is_array( $attributes['items'] ) ) ? $attributes['items'] : array();

$has_title       = ( '' !== trim( wp_strip_all_tags( $title ) ) );
$has_tags        = ( '' !== trim( wp_strip_all_tags( $tags ) ) );
$has_description = ( '' !== trim( wp_strip_all_tags( $description ) ) );
$has_intro       = ( $has_title || $has_tags || $has_description );

// Atributo "sizes" de cada posición (1 = horizontal, 2 = vertical, 3 = horizontal grande).
$sizes_by_slot = array(
	1 => '(max-width: 767px) 90vw, (max-width: 991px) 81vw, 49vw',
	2 => '(max-width: 767px) 77vw, (max-width: 991px) 48vw, 24vw',
	3 => '(max-width: 991px) 100vw, 55vw',
);

$figures = '';

foreach ( array_slice( $items, 0, 3 ) as $index => $item ) {
	if ( ! is_array( $item ) ) {
		continue;
	}

	$slot      = $index + 1; // la posición se conserva aunque haya huecos
	$image_id  = isset( $item['imageId'] ) ? absint( $item['imageId'] ) : 0;
	$image_url = isset( $item['imageUrl'] ) ? $item['imageUrl'] : '';
	$image_alt = isset( $item['imageAlt'] ) ? $item['imageAlt'] : '';
	$caption   = isset( $item['caption'] ) ? wp_kses( $item['caption'], $allowed_text_tags ) : '';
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
				'class'   => 'project-collage__image',
				'alt'     => $image_alt,
				'sizes'   => $sizes_by_slot[ $slot ],
				'loading' => 'lazy',
			)
		);

		$image_html = sprintf(
			'<img class="project-collage__image" width="%s" height="%s" src="%s" alt="%s" loading="lazy" />',
			esc_attr( $image_width ),
			esc_attr( $image_height ),
			esc_url( $image_url ),
			esc_attr( $image_alt )
		);
	}
	if ( ! $image_html && $image_url ) {
		$image_html = sprintf(
			'<img class="project-collage__image" src="%s" alt="%s" loading="lazy" />',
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
	<figure class="project-collage__item project-collage__item--<?php echo (int) $slot; ?>">
		<?php if ( $image_html ) : ?>
			<div class="project-collage__media">
				<?php echo $image_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			</div>
		<?php endif; ?>

		<?php if ( $has_caption ) : ?>
			<figcaption class="project-collage__caption"><?php echo $caption; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></figcaption>
		<?php endif; ?>
	</figure>
	<?php
	$figures .= ob_get_clean();
}

// Sin nada que mostrar no se pinta el bloque.
if ( ! $has_intro && '' === $figures ) {
	return;
}

// Añade las clases y estilos del bloque: wp-block-media-project-collage, alignfull, colores, id (anchor)...
$wrapper_attributes = get_block_wrapper_attributes( array( 'class' => 'project-collage' ) );
?>

<div class="wp-block-project-collage">
	<div class="project-collage" <?php //echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>>
		<?php if ( $has_intro ) : ?>
			<div class="project-collage__intro">
				<?php if ( $has_title ) : ?>
				<h<?php echo (int) $title_level; ?> class="project-collage__title">
					<?php if ( $title_url ) : ?>
						<a class="project-collage__title-link" href="<?php echo $title_url; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>"<?php echo $title_new ? ' target="_blank" rel="noopener noreferrer"' : ''; ?>><?php echo $title; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></a>
					<?php else : ?>
						<?php echo $title; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
					<?php endif; ?>
				</h<?php echo (int) $title_level; ?>>
				<?php endif; ?>

				<?php if ( $has_tags ) : ?>
					<p class="project-collage__tags"><?php echo $tags; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></p>
				<?php endif; ?>

				<?php if ( $has_description ) : ?>
					<p class="project-collage__description"><?php echo $description; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></p>
				<?php endif; ?>
			</div>
		<?php endif; ?>

		<?php echo $figures; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
	</div>
</div>
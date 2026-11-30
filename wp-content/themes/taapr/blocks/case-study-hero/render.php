<?php
/**
 * Render del bloque "Case Study Hero" (se carga desde block.json -> "render").
 *
 * Variables que WordPress pone disponibles aquí:
 *   $attributes (array)    atributos: imageId, imageUrl, imageAlt, caption, title, titleLevel, titleUrl, titleNewTab, tag, excerpt
 *   $content    (string)   contenido interno (este bloque no tiene InnerBlocks)
 *   $block      (WP_Block) instancia del bloque
 */

$title_level = isset( $attributes['titleLevel'] ) ? absint( $attributes['titleLevel'] ) : 1;
if ( $title_level < 1 || $title_level > 6 ) {
	$title_level = 1;
}

// Formato básico que permite el editor en cada campo.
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
$allowed_title_tags   = array(
	'em' => array(),
	'i'  => array(),
);

$caption = isset( $attributes['caption'] ) ? wp_kses( $attributes['caption'], $allowed_caption_tags ) : '';
$title   = isset( $attributes['title'] ) ? wp_kses( $attributes['title'], $allowed_title_tags ) : '';
$title_url = isset( $attributes['titleUrl'] ) ? esc_url( $attributes['titleUrl'] ) : '';
$title_new = ! empty( $attributes['titleNewTab'] );
$tag     = isset( $attributes['tag'] ) ? trim( wp_strip_all_tags( $attributes['tag'] ) ) : '';
$excerpt = isset( $attributes['excerpt'] ) ? wp_kses( $attributes['excerpt'], $allowed_caption_tags ) : '';

$image_id  = isset( $attributes['imageId'] ) ? absint( $attributes['imageId'] ) : 0;
$image_url = isset( $attributes['imageUrl'] ) ? $attributes['imageUrl'] : '';
$image_alt = isset( $attributes['imageAlt'] ) ? $attributes['imageAlt'] : '';
$image_width  = $image_id ? wp_get_attachment_metadata( $image_id )['width'] : 0;
$image_height = $image_id ? wp_get_attachment_metadata( $image_id )['height'] : 0;

// Imagen: con el ID se usa la de la biblioteca (trae srcset y sizes); si no, la URL guardada.
// Es la primera imagen de la página (suele ser LCP): se carga sin lazy y con prioridad alta.
$image_html = '';
if ( $image_id ) {
	$image_html = wp_get_attachment_image(
		$image_id,
		'full',
		false,
		array(
			'class'         => 'case-study-hero__image',
			'alt'           => $image_alt,
			'sizes'         => '100vw',
			'loading'       => 'eager',
			'fetchpriority' => 'high',
		)
	);

	$image_html = sprintf(
		'<img class="case-study-hero__image" width="%s" height="%s" src="%s" alt="%s" loading="lazy" />',
		esc_attr( $image_width ),
		esc_attr( $image_height ),
		esc_url( $image_url ),
		esc_attr( $image_alt )
	);
}
if ( ! $image_html && $image_url ) {
	$image_html = sprintf(
		'<img class="case-study-hero__image" src="%s" alt="%s" loading="eager" fetchpriority="high" />',
		esc_url( $image_url ),
		esc_attr( $image_alt )
	);
}

$has_caption = ( '' !== trim( wp_strip_all_tags( $caption ) ) );
$has_title   = ( '' !== trim( wp_strip_all_tags( $title ) ) );
$has_tag     = ( '' !== $tag );
$has_excerpt = ( '' !== trim( wp_strip_all_tags( $excerpt ) ) );

// Sin nada que mostrar no se pinta el bloque.
if ( ! $image_html && ! $has_caption && ! $has_title && ! $has_tag && ! $has_excerpt ) {
	return;
}

// Añade las clases y estilos del bloque: wp-block-media-case-study-hero, alignfull, colores, id (anchor)...
$wrapper_attributes = get_block_wrapper_attributes( array( 'class' => 'case-study-hero' ) );
?>
<div class="wp-block-case-study-hero">
	<div class="case-study-hero" <?php // echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>>
		<?php if ( $image_html ) : ?>
			<figure class="case-study-hero__media">
				<?php echo $image_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			</figure>
		<?php endif; ?>

		<?php if ( $has_caption ) : ?>
			<p class="case-study-hero__caption"><?php echo $caption; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></p>
		<?php endif; ?>

		<?php if ( $has_title ) : ?>
			<h<?php echo (int) $title_level; ?> class="case-study-hero__title">
				<?php if ( $title_url ) : ?>
					<a class="case-study-hero__title-link" href="<?php echo $title_url; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>"<?php echo $title_new ? ' target="_blank" rel="noopener noreferrer"' : ''; ?>><?php echo $title; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></a>
				<?php else : ?>
					<?php echo $title; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
				<?php endif; ?>
			</h<?php echo (int) $title_level; ?>>
		<?php endif; ?>

		<?php if ( $has_tag || $has_excerpt ) : ?>
			<div class="case-study-hero__meta">
				<?php if ( $has_tag ) : ?>
					<p class="case-study-hero__tag"><?php echo esc_html( $tag ); ?></p>
				<?php endif; ?>

				<?php if ( $has_excerpt ) : ?>
					<p class="case-study-hero__excerpt"><?php echo $excerpt; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></p>
				<?php endif; ?>
			</div>
		<?php endif; ?>
	</div>
</div>
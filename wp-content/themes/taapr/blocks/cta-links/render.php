<?php
/**
 * Render del bloque "CTA with Links" (se carga desde block.json -> "render").
 *
 * Variables que WordPress pone disponibles aquí:
 *   $attributes (array)    atributos: title, titleLevel, description, links (label, url, newTab)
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

$title       = isset( $attributes['title'] ) ? wp_kses( $attributes['title'], $allowed_title_tags ) : '';
$description = isset( $attributes['description'] ) ? wp_kses( $attributes['description'], $allowed_text_tags ) : '';
$links       = ( isset( $attributes['links'] ) && is_array( $attributes['links'] ) ) ? $attributes['links'] : array();

$has_title       = ( '' !== trim( wp_strip_all_tags( $title ) ) );
$has_description = ( '' !== trim( wp_strip_all_tags( $description ) ) );

// Flecha larga y fina de los enlaces.
$arrow_svg = '<svg class="cta-links__arrow" viewBox="0 0 22 7" width="22" height="7" aria-hidden="true" focusable="false"><path d="M0 3.5h21M17.8.6l3.4 2.9-3.4 2.9" fill="none" stroke="currentColor" stroke-width="1"/></svg>';

$items = '';

foreach ( $links as $link ) {
	if ( ! is_array( $link ) ) {
		continue;
	}

	$label = isset( $link['label'] ) ? trim( wp_strip_all_tags( $link['label'] ) ) : '';
	if ( '' === $label ) {
		continue; // un enlace sin texto no se pinta
	}

	$url     = isset( $link['url'] ) ? esc_url( $link['url'] ) : '';
	$new_tab = ! empty( $link['newTab'] );

	ob_start();
	?>
	<li class="cta-links__item">
		<?php if ( $url ) : ?>
			<a class="cta-links__link" href="<?php echo $url; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>"<?php echo $new_tab ? ' target="_blank" rel="noopener noreferrer"' : ''; ?>>
				<span class="cta-links__label" data-underline-link><?php echo esc_html( $label ); ?></span>
				<?php echo $arrow_svg; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			</a>
		<?php else : ?>
			<span class="cta-links__link">
				<span class="cta-links__label" data-underline-link><?php echo esc_html( $label ); ?></span>
				<?php echo $arrow_svg; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			</span>
		<?php endif; ?>
	</li>
	<?php
	$items .= ob_get_clean();
}

// Sin nada que mostrar no se pinta el bloque.
if ( ! $has_title && ! $has_description && '' === $items ) {
	return;
}

// Añade las clases y estilos del bloque: wp-block-text-cta-links, alignfull, colores, id (anchor)...
$wrapper_attributes = get_block_wrapper_attributes( array( 'class' => 'cta-links' ) );
?>

<div class="spacer" data-reveal="true">
	<div class="cta-links reveal__band" <?php // echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>>
		<div class="cta-links__inner">
			<?php if ( $has_title ) : ?>
				<h<?php echo (int) $title_level; ?> class="cta-links__title"><?php echo $title; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></h<?php echo (int) $title_level; ?>>
			<?php endif; ?>

			<?php if ( $has_description ) : ?>
				<p class="cta-links__description"><?php echo $description; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></p>
			<?php endif; ?>

			<?php if ( '' !== $items ) : ?>
				<ul class="cta-links__list">
					<?php echo $items; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
				</ul>
			<?php endif; ?>
		</div>
	</div>
</div>

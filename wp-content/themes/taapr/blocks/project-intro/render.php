<?php
/**
 * Render del bloque "Project Intro" (se carga desde block.json -> "render").
 *
 * Variables que WordPress pone disponibles aquí:
 *   $attributes (array)    atributos del bloque: title, titleLevel, tags, description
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

$has_title       = ( '' !== trim( wp_strip_all_tags( $title ) ) );
$has_tags        = ( '' !== trim( wp_strip_all_tags( $tags ) ) );
$has_description = ( '' !== trim( wp_strip_all_tags( $description ) ) );

// Sin nada que mostrar no se pinta el bloque.
if ( ! $has_title && ! $has_tags && ! $has_description ) {
	return;
}

// Añade las clases y estilos del bloque: wp-block-text-project-intro, alignfull, colores, id (anchor)...
$wrapper_attributes = get_block_wrapper_attributes( array( 'class' => 'project-intro' ) );
?>

<div class="wp-block-project-intro">
	<div class="project-intro" <?php // echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>>
		<div class="project-intro__inner">
			<?php if ( $has_title ) : ?>
			<h<?php echo (int) $title_level; ?> class="project-intro__title">
			<?php if ( $title_url ) : ?>
				<a class="project-intro__title-link" href="<?php echo $title_url; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>"<?php echo $title_new ? ' target="_blank" rel="noopener noreferrer"' : ''; ?>><?php echo $title; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></a>
			<?php else : ?>
				<?php echo $title; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			<?php endif; ?>
			</h<?php echo (int) $title_level; ?>>
			<?php endif; ?>

			<?php if ( $has_tags ) : ?>
				<p class="project-intro__tags"><?php echo $tags; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></p>
			<?php endif; ?>

			<?php if ( $has_description ) : ?>
				<p class="project-intro__description"><?php echo $description; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></p>
			<?php endif; ?>
		</div>
	</div>
</div>

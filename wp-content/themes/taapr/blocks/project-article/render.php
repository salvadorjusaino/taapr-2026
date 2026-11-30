<?php
/**
 * Render del bloque "Project Article" (se carga desde block.json -> "render").
 *
 * Variables que WordPress pone disponibles aquí:
 *   $attributes (array)    atributos: subheading, imageId, imageUrl, imageAlt, caption
 *   $content    (string)   HTML de los bloques internos (columna derecha)
 *   $block      (WP_Block) instancia del bloque
 */

// Formato básico que permite el editor en cada campo.
$allowed_subheading_tags = array(
	'em' => array(),
	'i'  => array(),
);
$allowed_caption_tags    = array(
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

$subheading = isset( $attributes['subheading'] ) ? wp_kses( $attributes['subheading'], $allowed_subheading_tags ) : '';
$caption    = isset( $attributes['caption'] ) ? wp_kses( $attributes['caption'], $allowed_caption_tags ) : '';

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
			'class'   => 'project-article__image',
			'alt'     => $image_alt,
			'sizes'   => '(max-width: 767px) 96vw, (max-width: 991px) 41vw, 35vw', // una columna en móvil, ~40 % en tablet, ~34 % en escritorio
			'loading' => 'lazy',
		)
	);

	$image_html = sprintf(
		'<img class="project-article__image" width="%s" height="%s" src="%s" alt="%s" loading="lazy" />',
		esc_attr( $image_width ),
		esc_attr( $image_height ),
		esc_url( $image_url ),
		esc_attr( $image_alt )
	);
}
if ( ! $image_html && $image_url ) {
	$image_html = sprintf(
		'<img class="project-article__image" src="%s" alt="%s" loading="lazy" />',
		esc_url( $image_url ),
		esc_attr( $image_alt )
	);
}

$has_subheading = ( '' !== trim( wp_strip_all_tags( $subheading ) ) );
$has_caption    = ( '' !== trim( wp_strip_all_tags( $caption ) ) );
$has_figure     = ( $image_html || $has_caption );
$has_aside      = ( $has_subheading || $has_figure );
$has_content    = ( '' !== trim( $content ) );

// Sin nada que mostrar no se pinta el bloque.
if ( ! $has_aside && ! $has_content ) {
	return;
}

// Si falta una columna, la otra se queda en su sitio (no se estira): se marca para el CSS.
$extra_class        = 'project-article' . ( $has_aside ? '' : ' project-article--no-aside' ) . ( $has_content ? '' : ' project-article--no-content' );
$wrapper_attributes = get_block_wrapper_attributes( array( 'class' => $extra_class ) );
?>

<div class="wp-block-project-article">
	<div class="project-article" <?php // echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>>
		<?php if ( $has_aside ) : ?>
			<div class="project-article__aside">
				<?php if ( $has_subheading ) : ?>
					<p class="project-article__subheading"><?php echo $subheading; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></p>
				<?php endif; ?>

				<?php if ( $has_figure ) : ?>
					<figure class="project-article__figure">
						<?php if ( $image_html ) : ?>
							<div class="project-article__media">
								<?php echo $image_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
							</div>
						<?php endif; ?>

						<?php if ( $has_caption ) : ?>
							<figcaption class="project-article__caption"><?php echo $caption; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></figcaption>
						<?php endif; ?>
					</figure>
				<?php endif; ?>
			</div>
		<?php endif; ?>

		<?php if ( $has_content ) : ?>
			<div class="project-article__content">
				<?php echo $content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- HTML de bloques internos ya validado por WordPress ?>
			</div>
		<?php endif; ?>
	</div>
</div>

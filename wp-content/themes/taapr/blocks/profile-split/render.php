<?php
/**
 * Render del bloque "Profile Split" (se carga desde block.json -> "render").
 *
 * Variables que WordPress pone disponibles aquí:
 *   $attributes (array)    atributos: imageId, imageUrl, imageAlt, caption, title, titleLevel, titleUrl, titleNewTab, tags, description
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
$caption     = isset( $attributes['caption'] ) ? wp_kses( $attributes['caption'], $allowed_text_tags ) : '';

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
			'class'   => 'profile-split__image',
			'alt'     => $image_alt,
			'sizes'   => '(max-width: 767px) 100vw, 49vw', // una columna en móvil, ~mitad en tablet y escritorio
			'loading' => 'lazy',
		)
	);

	$image_html = sprintf(
		'<img class="profile-split__image" width="%s" height="%s" src="%s" alt="%s" loading="lazy" />',
		esc_attr( $image_width ),
		esc_attr( $image_height ),
		esc_url( $image_url ),
		esc_attr( $image_alt )
	);
}
if ( ! $image_html && $image_url ) {
	$image_html = sprintf(
		'<img class="profile-split__image" src="%s" alt="%s" loading="lazy" />',
		esc_url( $image_url ),
		esc_attr( $image_alt )
	);
}

$has_caption     = ( '' !== trim( wp_strip_all_tags( $caption ) ) );
$has_title       = ( '' !== trim( wp_strip_all_tags( $title ) ) );
$has_tags        = ( '' !== trim( wp_strip_all_tags( $tags ) ) );
$has_description = ( '' !== trim( wp_strip_all_tags( $description ) ) );
$has_figure      = ( $image_html || $has_caption );
$has_content     = ( $has_title || $has_tags || $has_description );

// Sin nada que mostrar no se pinta el bloque.
if ( ! $has_figure && ! $has_content ) {
	return;
}

// Añade las clases y estilos del bloque: wp-block-media-profile-split, alignfull, colores, id (anchor)...
$is_reversed        = ! empty( $attributes['reverse'] );
$extra_class        = 'profile-split' . ( $is_reversed ? ' profile-split--reverse' : '' ) . ( $has_figure ? '' : ' profile-split--no-media' ) . ( $has_content ? '' : ' profile-split--no-content' );
$wrapper_attributes = get_block_wrapper_attributes( array( 'class' => $extra_class ) );
?>


<div class="wp-block-profile-split" <?php // echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>>
	
	<div class="profile-split">
		<?php if ( $has_content ) : ?>
		<div class="profile-split__content">
			<div class="profile-split__media-wrapper">
				<?php if ( $has_title || $has_tags ) : ?>
					<div class="profile-split__header">
						<?php if ( $has_title ) : ?>
							<h<?php echo (int) $title_level; ?> class="profile-split__title">
								<?php if ( $title_url ) : ?>
								<a class="profile-split__title-link" href="<?php echo $title_url; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>"<?php echo $title_new ? ' target="_blank" rel="noopener noreferrer"' : ''; ?>><?php echo $title; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></a>
								<?php else : ?>
									<?php echo $title; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
								<?php endif; ?>
							</h<?php echo (int) $title_level; ?>>
						<?php endif; ?>

						<?php if ( $has_tags ) : ?>
							<p class="profile-split__tags"><?php echo $tags; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></p>
						<?php endif; ?>
					</div>
				<?php endif; ?>
			</div>
		</div>
		<?php endif; ?>
	</div>

	<div class="profile-split <?php echo $is_reversed ? 'profile-split--reverse' : ''; ?><?php echo $has_figure ? '' : ' profile-split--no-media'; ?><?php echo $has_content ? '' : ' profile-split--no-content'; ?>">
		<?php if ( $has_figure ) : ?>
			<figure class="profile-split__figure">
				<?php if ( $image_html ) : ?>
					<div class="profile-split__media">
						<?php echo $image_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
					</div>
				<?php endif; ?>

				<?php if ( $has_caption ) : ?>
					<figcaption class="profile-split__caption"><?php echo $caption; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></figcaption>
				<?php endif; ?>
			</figure>
		<?php endif; ?>

		<?php if ( $has_content ) : ?>
			<div class="profile-split__content">
				<?php if ( $has_title || $has_tags ) : ?>
					<div class="profile-split__header">
						<?php if ( $has_title ) : ?>
							<h<?php echo (int) $title_level; ?> class="profile-split__title">
								<?php if ( $title_url ) : ?>
								<a class="profile-split__title-link" href="<?php echo $title_url; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>"<?php echo $title_new ? ' target="_blank" rel="noopener noreferrer"' : ''; ?>><?php echo $title; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></a>
								<?php else : ?>
									<?php echo $title; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
								<?php endif; ?>
							</h<?php echo (int) $title_level; ?>>
						<?php endif; ?>

						<?php if ( $has_tags ) : ?>
							<p class="profile-split__tags"><?php echo $tags; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></p>
						<?php endif; ?>
					</div>
				<?php endif; ?>

				<?php if ( $has_description ) : ?>
					<p class="profile-split__description"><?php echo $description; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></p>
				<?php endif; ?>
			</div>
		<?php endif; ?>
	</div>
</div>
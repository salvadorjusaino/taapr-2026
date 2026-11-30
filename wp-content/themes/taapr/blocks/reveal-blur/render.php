<?php
/**
 * Render callback for taapr/reveal-blur.
 */

$image_url = isset( $attributes['imageUrl'] ) ? esc_url( $attributes['imageUrl'] ) : '';
$image_alt = isset( $attributes['imageAlt'] ) ? esc_attr( $attributes['imageAlt'] ) : '';

$as_spacer = array_key_exists( 'asSpacer', $attributes ) ? (bool) $attributes['asSpacer'] : false;

if ( $as_spacer ) {
	$wrapper_attributes = get_block_wrapper_attributes( array( 'class' => 'spacer' ) );
	?>
	<div class="spacer wp-block-reveal-blur" data-reveal="true">
		<div class="reveal__band">
			<div class="reveal__content">
				<?php echo $content; ?>
			</div>
		</div>
	</div>
	<?php
	return;
}

$content_overlay = array_key_exists( 'contentOverlay', $attributes ) ? (bool) $attributes['contentOverlay'] : true;
$content_class = 'reveal__content' . ( $content_overlay ? ' reveal__content--overlay' : '' );

$wrapper_attributes = get_block_wrapper_attributes(
	array(
		'class' => 'reveal',
		'data-reveal' => 'true',
	)
);

?>
<div class="reveal wp-block-reveal-blur" data-reveal="true" <?php //echo $wrapper_attributes; ?>>
	<?php if ( $image_url ) : ?>
		<div class="reveal__blur" aria-hidden="true">
			<img src="<?php echo $image_url; ?>" alt="" loading="lazy" />
		</div>
	<?php endif; ?>

	<div class="reveal__band">
		<?php if ( $image_url ) : ?>
			<img class="reveal__sharp" src="<?php echo $image_url; ?>" alt="<?php echo $image_alt; ?>" loading="lazy" />
		<?php endif; ?>

		<div class="<?php echo esc_attr( $content_class ); ?>">
			<?php echo $content; ?>
		</div>
	</div>
</div>
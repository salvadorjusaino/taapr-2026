<?php
/**
 * Render callback for taapr/reveal-blur.
 */

$image_url = isset( $attributes['imageUrl'] ) ? esc_url( $attributes['imageUrl'] ) : '';
$image_alt = isset( $attributes['imageAlt'] ) ? esc_attr( $attributes['imageAlt'] ) : '';

$wrapper_attributes = get_block_wrapper_attributes( array( 'class' => 'reveal' ) );

?>
<div class="spacer" data-reveal="true">
	<div class="reveal__band">
		<div class="reveal__content">
			<?php echo $content; ?>
		</div>
	</div>
</div>
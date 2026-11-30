<?php
/**
 * Render del bloque taapr/sticky-steps.
 *
 * @var array $attributes Atributos del bloque.
 */

$steps = ( isset( $attributes['steps'] ) && is_array( $attributes['steps'] ) ) ? array_values( $attributes['steps'] ) : array();
if ( ! $steps ) {
	return;
}

$label  = ! empty( $attributes['label'] ) ? $attributes['label'] : __( 'Sticky Steps', 'taapr' );
$reveal = ( isset( $attributes['reveal'] ) && in_array( $attributes['reveal'], array( 'lines', 'words', 'chars' ), true ) )
	? $attributes['reveal']
	: 'lines';

$subtitle   = ( isset( $attributes['subtitle'] ) && is_string( $attributes['subtitle'] ) ) ? $attributes['subtitle'] : '';
$text_large = ( isset( $attributes['textLarge'] ) && is_string( $attributes['textLarge'] ) ) ? $attributes['textLarge'] : '';

// Ids únicos por instancia, para poder usar el bloque varias veces en la misma página
$uid = wp_unique_id( 'stp-' );

$allowed_text = array(
	'br'     => array(),
	'strong' => array(),
	'b'      => array(),
	'em'     => array(),
	'i'      => array(),
	'a'      => array(
		'href'   => true,
		'target' => true,
		'rel'    => true,
	),
);

$wrapper = get_block_wrapper_attributes( array( 'class' => 'section-content-sticky-steps' ) );

?>

<section class="default-section">
	<div class="section-wrapper snap-start">
		<div class="expertise">
			<?php
				$subtitle_out   = $subtitle ? esc_html( wp_strip_all_tags( $subtitle ) ) : '';
				$text_large_out = $text_large ? wp_kses( $text_large, $allowed_text ) : '';
			?>
			<?php if ( $subtitle_out ) : ?>
			<p class="expertise__eyebrow"><?php echo $subtitle_out; ?></p>
			<?php endif; ?>
			<?php if ( $text_large_out ) : ?>
			<h2 class="expertise__lead"><?php echo $text_large_out; ?></h2>
			<?php endif; ?>
		</div>
		<div class="steps">
			<div class="steps__container">
				<div data-sticky-steps-init class="steps__collection">
					<div class="steps__list">

						<?php foreach ( $steps as $i => $step ) : ?>
						<!-- STEP <?php echo '0'.( $i + 1 ); ?> -->
						<div class="steps__item" data-sticky-steps-item data-sticky-steps-item-status="active">
							<h3 class="steps__label" data-sticky-steps-anchor><?php echo ( $step['title'] ?? '' ); ?></h3>
							<div class="steps__media">
							<div class="steps__sticky">
								<div class="steps__services">
								<?php echo ( $step['text'] ?? '' ); ?>
								</div>
							</div>
							</div>
						</div>
						<?php endforeach; ?>

					</div>
				</div>
			</div>
		</div>
	</div>
</section>
<?php
/**
 * Render del bloque taapr/cover-video.
 *
 * @var array  $attributes Atributos del bloque.
 * @var string $content    HTML de los bloques internos.
 */

$video = ! empty( $attributes['videoUrl'] ) ? $attributes['videoUrl'] : '';
if ( ! $video ) {
	return;
}

$poster   = ! empty( $attributes['posterUrl'] ) ? $attributes['posterUrl'] : '';
$autoplay = ! empty( $attributes['autoplay'] ) ? 'true' : 'false';
$dim      = isset( $attributes['dim'] ) ? max( 0, min( 80, (int) $attributes['dim'] ) ) / 100 : 0.3;

$wrapper = get_block_wrapper_attributes( array(
	'class' => 'wp-block-cover snap-block',
	'style' => '--video-dim:' . $dim,
) );
?>
<div <?php echo $wrapper; // phpcs:ignore WordPress.Security.EscapeOutput ?>>
	<div class="video-cover__media">
		<div class="bunny-player" data-bunny-player-init data-player-muted="true" data-player-activated="false" data-player-autoplay="<?php echo esc_attr( $autoplay ); ?>" data-player-hover="idle" data-player-src="<?php echo esc_url( $video ); ?>" data-player-status="idle" data-player-update-size="cover" data-player-lazy="meta" data-player-fullscreen="false">
			<div data-player-before class="bunny-player__before"></div>
			<video preload="metadata" playsinline class="bunny-player__video"></video>
			<?php if ( $poster ) : ?>
				<img src="<?php echo esc_url( $poster ); ?>" alt="" class="bunny-player__placeholder">
			<?php endif; ?>
			<div class="bunny-player__dark"></div>
			<button type="button" data-player-control="playpause" class="bunny-player__playpause" aria-label="<?php esc_attr_e( 'Play or pause the video', 'taapr' ); ?>">
				<span class="bunny-player__big-btn">
					<svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 24 24" fill="none" class="bunny-player__pause-svg"><path d="M16 5V19" stroke="currentColor" stroke-width="3" stroke-miterlimit="10"></path><path d="M8 5V19" stroke="currentColor" stroke-width="3" stroke-miterlimit="10"></path></svg>
					<svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 24 24" fill="none" class="bunny-player__play-svg"><path d="M6 12V5.01109C6 4.05131 7.03685 3.4496 7.87017 3.92579L14 7.42855L20.1007 10.9147C20.9405 11.3945 20.9405 12.6054 20.1007 13.0853L14 16.5714L7.87017 20.0742C7.03685 20.5503 6 19.9486 6 18.9889V12Z" fill="currentColor"></path></svg>
				</span>
			</button>
			<div class="bunny-player__loading"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" fill="none" class="bunny-player__loading-svg"><path fill="currentColor" d="M73,50c0-12.7-10.3-23-23-23S27,37.3,27,50 M30.9,50c0-10.5,8.5-19.1,19.1-19.1S69.1,39.5,69.1,50"><animateTransform attributeName="transform" attributeType="XML" type="rotate" dur="1s" from="0 50 50" to="360 50 50" repeatCount="indefinite"></animateTransform></path></svg></div>
		</div>
	</div>

	<div class="video-cover__content">
		<?php echo $content; // phpcs:ignore WordPress.Security.EscapeOutput ?>
	</div>
</div>
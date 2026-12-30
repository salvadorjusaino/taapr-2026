<?php
/**
 * Front-end render for the "taapr/snap-image-text" block.
 *
 * One full-screen image or video with a headline of several lines, an optional text and links with arrows.
 * initSnapPanels() (theme main.js), shared with Snap panels, adds the snap (Lenis Snap), the blur and
 * the title animation. initBackgroundVideos() (theme main.js) plays the video while it is on screen.
 * Without JavaScript it scrolls like any other section.
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Inner content (unused, dynamic block).
 * @var WP_Block $block      Block instance.
 */

defined( 'ABSPATH' ) || exit;

// Each line break of the editor is a line of the title.
$lines = array();
foreach ( preg_split( '/<br\s*\/?>|\R/i', (string) ( $attributes['title'] ?? '' ) ) as $line ) {
	$line = trim( html_entity_decode( wp_strip_all_tags( $line ), ENT_QUOTES | ENT_HTML5, 'UTF-8' ) );
	if ( '' !== $line ) {
		$lines[] = $line;
	}
}

// Optional text under the title.
$text = wp_kses(
	(string) ( $attributes['text'] ?? '' ),
	array(
		'br'     => array(),
		'strong' => array(),
		'em'     => array(),
		'a'      => array(
			'href'   => true,
			'target' => true,
			'rel'    => true,
		),
	)
);
$has_text = '' !== trim( wp_strip_all_tags( $text ) );

$links = array();
foreach ( (array) ( $attributes['links'] ?? array() ) as $item ) {
	$label = is_array( $item ) ? trim( (string) ( $item['label'] ?? '' ) ) : '';
	if ( '' !== $label ) {
		$links[] = array(
			'label'  => $label,
			'url'    => trim( (string) ( $item['url'] ?? '' ) ),
			'newTab' => ! empty( $item['newTab'] ),
		);
	}
}

$video_id = (int) ( $attributes['videoId'] ?? 0 );
$video    = $video_id ? (string) wp_get_attachment_url( $video_id ) : '';
if ( '' === $video ) {
	$video = (string) ( $attributes['videoUrl'] ?? '' );
}

// With a video, the image is its cover: seen while the video loads, or if it can't play.
$image_id  = (int) ( $attributes['imageId'] ?? 0 );
$image_url = (string) ( $attributes['imageUrl'] ?? '' );
$alt       = '' === $video ? (string) ( $attributes['imageAlt'] ?? '' ) : '';
$image     = $image_id ? taapr_get_attachment_image_full_clean( $image_id, 'snap-image-text__img', $alt ) : '';
if ( ! $image && '' !== $image_url ) {
	$image = sprintf(
		'<img class="snap-image-text__img" src="%1$s" alt="%2$s" loading="lazy" decoding="async" />',
		esc_url( $image_url ),
		esc_attr( $alt )
	);
}

if ( ! $lines && ! $has_text && ! $links && ! $image && '' === $video ) {
	return;
}

$tag     = 1 === (int) ( $attributes['headingLevel'] ?? 2 ) ? 'h1' : 'h2';
$overlay = min( 80, max( 0, (int) ( $attributes['overlay'] ?? 40 ) ) );
$focal_x = min( 1, max( 0, (float) ( $attributes['focalPoint']['x'] ?? 0.5 ) ) );
$focal_y = min( 1, max( 0, (float) ( $attributes['focalPoint']['y'] ?? 0.5 ) ) );
$style   = sprintf(
	'--snap-image-text-overlay:%1$s;--snap-image-text-pos:%2$s%% %3$s%%;',
	$overlay / 100,
	round( $focal_x * 100, 2 ),
	round( $focal_y * 100, 2 )
);
// White text by default. Dark text is for light images, and its veil is white.
$class      = 'snap-image-text' . ( 'dark' === ( $attributes['textColor'] ?? 'white' ) ? ' snap-image-text--dark' : '' );
// Large title: the size of reveal-heading-text.
$class     .= 'large' === ( $attributes['titleSize'] ?? 'small' ) ? ' snap-image-text--large' : '';
$word_index = 0;
?>
<div class="<?php echo esc_attr( $class ); ?>" data-snap-panels style="<?php echo esc_attr( $style ); ?>">
	<div class="snap-image-text__panel" data-snap-panel>
		<div class="snap-image-text__media">
			<?php echo $image; // phpcs:ignore WordPress.Security.EscapeOutput ?>
			<?php if ( '' !== $video ) : ?>
				<?php // Background video. #t shows its first frame on iPhone when there is no cover. ?>
				<video class="snap-image-text__video" data-background-video src="<?php echo esc_url( $video . '#t=0.001' ); ?>" muted loop playsinline disablepictureinpicture disableremoteplayback preload="<?php echo $image ? 'none' : 'metadata'; ?>" tabindex="-1" aria-hidden="true"></video>
			<?php endif; ?>
		</div>
		<div class="snap-image-text__content" data-snap-content>
			<?php if ( $lines ) : ?>
				<<?php echo $tag; // phpcs:ignore WordPress.Security.EscapeOutput ?> class="snap-image-text__title"><?php
				foreach ( $lines as $l => $line ) {
					// The space keeps the lines apart for search engines and screen readers.
					echo $l ? ' ' : '';
					echo '<span class="snap-image-text__line">';
					// Masked words, as in Snap panels. The space between them lets a line wrap.
					foreach ( preg_split( '/\s+/', $line ) as $w => $word ) {
						printf(
							'%1$s<span class="snap-image-text__word" data-snap-word><span class="snap-image-text__word-inner" style="--i:%2$d">%3$s</span></span>',
							$w ? ' ' : '',
							(int) $word_index++,
							esc_html( $word )
						);
					}
					echo '</span>';
				}
				?></<?php echo $tag; // phpcs:ignore WordPress.Security.EscapeOutput ?>>
			<?php endif; ?>
			<?php if ( $has_text ) : ?>
				<p class="snap-image-text__text"><?php echo $text; // phpcs:ignore WordPress.Security.EscapeOutput ?></p>
			<?php endif; ?>
			<?php if ( $links ) : ?>
				<ul class="snap-image-text__links">
					<?php foreach ( $links as $item ) : ?>
						<li>
							<a class="snap-image-text__link"<?php echo '' !== $item['url'] ? ' href="' . esc_url( $item['url'] ) . '"' : ''; ?><?php echo $item['newTab'] ? ' target="_blank" rel="noopener noreferrer"' : ''; ?>>
								<span><?php echo esc_html( $item['label'] ); ?></span>
								<?php // Global hover: .link-arrow (theme stylesheet). ?>
								<span class="snap-image-text__arrow link-arrow" aria-hidden="true"><svg xmlns="http://www.w3.org/2000/svg" width="26" height="8" fill="none" viewBox="0 0 26 8"><path fill="currentColor" d="M0 3.682v.5h25v-1H0zm25.354.354a.5.5 0 0 0 0-.708L22.172.146a.5.5 0 1 0-.707.708l2.828 2.828-2.828 2.828a.5.5 0 1 0 .707.708z"/></svg></span>
							</a>
						</li>
					<?php endforeach; ?>
				</ul>
			<?php endif; ?>
		</div>
	</div>
	<?php // Fixed layer that blurs the page while the image comes in and leaves. Off until initSnapPanels() runs. ?>
	<div class="snap-image-text__overlay" data-snap-overlay aria-hidden="true"></div>
</div>

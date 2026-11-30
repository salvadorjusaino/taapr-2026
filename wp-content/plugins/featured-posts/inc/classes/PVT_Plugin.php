<?php

/**
 * Project : featured-posts
 * User: salvadorjusaino
 * Date: 22/10/2026
 * Time: 00:00 AM
 */

require_once( ABSPATH . 'wp-admin/includes/plugin.php' );

class PVT_Plugin {

	/**
	 * Plugin options.
	 *
	 * @since 1.0.0
	 *
	 * @var array
	 */
	protected $options = array();


	/**
	 * PVT_Plugin constructor.
	 */
	public function __construct() {

		add_action( 'admin_init', array( $this, 'add_custom_columns_head' ) );
		add_action( 'wp_ajax_nsstory_featured', array( $this, 'ajax_handler_featured_toggle' ) );
		add_action( 'restrict_manage_posts', array( $this, 'custom_table_filtering' ) );

		add_filter( 'parse_query', array( $this, 'custom_query_filtering' ) );
		//add_filter( 'pre_get_posts', array( $this, 'custom_filtering_query_for_listing' ) );


		add_action( 'add_meta_boxes_post', [$this, 'add_post_video_meta_boxes_block_editor'] );
		add_action( 'add_meta_boxes_post', [$this, 'add_background_footer_meta_boxes_block_editor'] );
		add_action( 'add_meta_boxes_page', [$this, 'add_background_footer_meta_boxes_block_editor'] );
		add_action( 'save_post', [$this, 'save_post_video_meta_box_data'] );
		add_action( 'save_post', [$this, 'save_background_footer_meta_box_data'] );
		add_action( 'admin_enqueue_scripts', array($this, 'enqueue_admin_scripts') );
		//add_action( 'wp_enqueue_scripts', [$this, 'enqueue_frontend_scripts'] );

		//add_filter( 'post_thumbnail_html', [$this, 'post_video_thumbnail_filter'], 10, 2);
	}

	/**
	 * Add video meta box
	 *
	 * @param post $post The post object
	 * @link https://codex.wordpress.org/Plugin_API/Action_Reference/add_meta_boxes
	 */

	function add_post_video_meta_boxes_block_editor ($post){
		add_meta_box( 'pvt_post_video_meta_box', __( 'Is featured', 'pvt' ), [$this, 'post_story_build_meta_box_block_editor'], 'post', 'side', 'high', array(
			'__block_editor_compatible_meta_box' => true,
		));
	}


	/**
	 * Build custom field meta box
	 *
	 * @param post $post The post object
	 */


	/**
	 * Add Background Footer meta box (Post + Page)
	 *
	 * @param WP_Post $post The post object.
	 */
	function add_background_footer_meta_boxes_block_editor( $post ) {
		$screen = ( is_object( $post ) && ! empty( $post->post_type ) ) ? $post->post_type : null;
		if ( ! $screen ) {
			return;
		}

		add_meta_box(
			'pvt_background_footer_meta_box',
			__( 'Background Footer', 'pvt' ),
			[ $this, 'background_footer_build_meta_box_block_editor' ],
			$screen,
			'side',
			'default',
			array(
				'__block_editor_compatible_meta_box' => true,
			)
		);
	}

	/**
	 * Build Background Footer meta box
	 *
	 * @param WP_Post $post The post object.
	 */
	function background_footer_build_meta_box_block_editor( $post ) {
		// Make sure the form request comes from WordPress.
		wp_nonce_field( basename( __FILE__ ), 'pvt_background_footer_meta_box_nonce' );

		$current = get_post_meta( $post->ID, 'pvt_background_footer', true );
		if ( empty( $current ) ) {
			$current = 'light';
		}
		?>
		<div class="editor-post-link">
			<div class="components-base-control" style="display: flex; margin-bottom: 1em;">
				<div class="components-base-control__field" style="width: 100%;">
					<label for="pvt_background_footer" style="display:block; margin-bottom: 6px;">
						<strong><?php esc_html_e( 'Background Footer', 'pvt' ); ?></strong>
					</label>
					<select id="pvt_background_footer" name="pvt_background_footer" style="width: 100px;">
						<option value="light" <?php selected( $current, 'light' ); ?>><?php esc_html_e( 'Light', 'pvt' ); ?></option>
						<option value="dark" <?php selected( $current, 'dark' ); ?>><?php esc_html_e( 'Dark', 'pvt' ); ?></option>
					</select>
				</div>
			</div>
		</div>
		<?php
	}

	/**
	 * Save Background Footer meta box data.
	 *
	 * @param int $post_id The post ID.
	 */
	function save_background_footer_meta_box_data( $post_id ) {
		if ( ! isset( $_POST['pvt_background_footer_meta_box_nonce'] ) || ! wp_verify_nonce( $_POST['pvt_background_footer_meta_box_nonce'], basename( __FILE__ ) ) ) {
			return;
		}

		// Return if autosave.
		if ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) {
			return;
		}

		// Check the user's permissions.
		if ( ! current_user_can( 'edit_post', $post_id ) ) {
			return;
		}

		if ( ! isset( $_POST['pvt_background_footer'] ) ) {
			delete_post_meta( $post_id, 'pvt_background_footer' );
			return;
		}

		$value   = sanitize_text_field( wp_unslash( $_POST['pvt_background_footer'] ) );
		$allowed = array( 'light', 'dark' );
		if ( ! in_array( $value, $allowed, true ) ) {
			$value = 'light';
		}

		update_post_meta( $post_id, 'pvt_background_footer', $value );
	}

	function post_story_build_meta_box_block_editor($post){
	  	// make sure the form request comes from WordPress
		wp_nonce_field( basename( __FILE__ ), 'pvt_story_format_meta_box_nonce' );

	  	// retrieve the pvt_post_video_url current value
		//$story_format = get_post_meta( $post->ID, '_story_format_template', true );
		$is_story_featured = get_post_meta( $post->ID, 'is_featured', true );
		//$is_story_featured_parallax = get_post_meta( $post->ID, 'is_featured_parallax', true );

	  ?>
	    <div class="editor-post-link">
	    	<div class="components-base-control" style="display: flex; margin-bottom: 1em;">
	    		<div class="components-base-control__field" style="width: 100%;">
	    			<div class="components-input-control__container" style="display: flex; align-items: center;">

						<strong><?php esc_html_e( 'Homepage', 'pvt' ); ?></strong>
	    			</div>
	    		</div>
	    	</div>

	    	<div class="components-base-control" style="display: flex; margin-bottom: 1em;">
	    		<div class="components-base-control__field" style="width: 100%;">
	    			<div class="components-input-control__container" style="display: flex; align-items: center;">
	    				<input class="checkbox luxeicon-checkbox" type="checkbox" id="is_story_featured" name="story_featured" value="<?php echo $is_story_featured; ?>" <?php checked( $is_story_featured, 'yes', true ); ?> style="margin: 0px 10px 0px 0px;" />
						<label for="is_story_featured"><?php esc_html_e( 'Check this to make featured.', 'pvt' ); ?></label>
	    			</div>
	    		</div>
	    	</div>
	    </div>
		  <?php
	}

	/**
	 * Store custom field meta box data
	 *
	 * @param int $post_id The post ID.
	 * @link https://codex.wordpress.org/Plugin_API/Action_Reference/save_post
	 */
	function save_post_video_meta_box_data( $post_id ){
		// verify taxonomies meta box nonce
		if ( !isset( $_POST['pvt_story_format_meta_box_nonce'] ) || !wp_verify_nonce( $_POST['pvt_story_format_meta_box_nonce'], basename( __FILE__ ) ) ){
			return;
		}

		// return if autosave
		if ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ){
			return;
		}

		// Check the user's permissions.
		if ( ! current_user_can( 'edit_post', $post_id ) ){
			return;
		}

		// store custom fields values
		if ( isset( $_REQUEST['story_featured'] ) ) {
			update_post_meta( $post_id, 'is_featured', $_POST['story_featured']);
		}
		else
		{
			delete_post_meta( $post_id, 'is_featured' );
		}

		/*if ( isset( $_REQUEST['story_featured_parallax'] ) ) {
			update_post_meta( $post_id, 'is_featured_parallax', $_POST['story_featured_parallax']);
		}
		else
		{
			delete_post_meta( $post_id, 'is_featured_parallax' );
		}*/


	}//function save_post_video_meta_box_data

	/**
	 * Load assets.
	 *
	 * @since 2.0.0
	 */
	public function load_assets() {
		global $pagenow;

		if ( 'edit.php' !== $pagenow ) {
			return;
		}

		if ( ! current_user_can( 'unfiltered_html' ) ) {
			return;
		}


	}

	/**
	 * Enqueue scripts and styles for admin.
	 */
	function enqueue_admin_scripts($hook) {

		wp_enqueue_style( 'pvt-admin-style', __PVT_PLUGIN_URL__ . 'css/admin/admin.min.css' );
		wp_enqueue_script( 'pvt-admin-script', __PVT_PLUGIN_URL__ . 'js/admin/admin.min.js' );

		global $pagenow;

		if ( 'edit.php' !== $pagenow ) {
			return;
		}

		if ( ! current_user_can( 'unfiltered_html' ) ) {
			return;
		}

		$localize_args = array(
			'ajaxurl' => admin_url( 'admin-ajax.php' ),
			'nonce'   => wp_create_nonce( 'ajax-nonce' ),
		);

		wp_localize_script( 'pvt-admin-script', 'LXSF_OBJ', $localize_args );


	}

    public function enqueue_frontend_scripts(){
	    wp_enqueue_style( 'pvt-frontend-style', __PVT_PLUGIN_URL__ . '/css/frontend/plugin.min.css' );
	    wp_enqueue_script( 'pvt-admin-script', __PVT_PLUGIN_URL__ . '/js/frontend/frontend.min.js', ['jquery'] );
    }


    /* Post List */

    /**
	 * Add columns to the listing.
	 *
	 * @since 1.0.0
	 */
	public function add_custom_columns_head() {

		$allowed = $this->get_allowed_post_types();

		if ( ! empty( $allowed ) ) {
			foreach ( $allowed as $post_type ) {
				add_filter( 'manage_edit-' . $post_type . '_columns', array( $this, 'add_featured_column_heading' ), 2 );

				add_action( 'manage_' . $post_type . '_posts_custom_column', array( $this, 'add_featured_column_content' ), 10, 2 );
			}
		}
	}

	/**
	 * Add heading in the featured column.
	 *
	 * @since 1.0.0
	 *
	 * @param array $columns Columns.
	 */
	public function add_featured_column_heading( $columns ) {
		$columns['story_featured_posts_col'] = esc_html__( 'Featured', 'pvt' );
		//$columns['story_featured_parallax_posts_col'] = esc_html__( 'Story Parallax', 'pvt' );
		return $columns;
	}

	/**
	 * Filtering dropdown in the post listing.
	 *
	 * @since 1.0.0
	 */
	public function custom_table_filtering() {
		global $typenow;

		$allowed = $this->get_allowed_post_types();

		if ( ! in_array( $typenow, $allowed, true ) ) {
			return;
		}

		$selected_now = '';

		if ( isset( $_GET['filter-story'] ) ) {
			$selected_now = esc_attr( $_GET['filter-story'] );
		}

		echo '<select name="filter-story" id="filter-story">';
		echo 	'<option value="">' . esc_html__( 'Show All', 'ns-featured-posts' ) . '</option>';
		echo 	'<option value="is_featured" ' . selected( $selected_now, 'is_featured', false ) . '>' . esc_html__( 'Featured', 'pvt' ) . '</option>';
		//echo 	'<option value="'is_featured'_parallax" ' . selected( $selected_now, 'is_featured_parallax', false ) . '>' . esc_html__( 'Story Parallax', 'pvt' ) . '</option>';
		echo '</select>';
	}

	/**
	 * Query filtering in the post listing.
	 *
	 * @since 1.0.0
	 *
	 * @param WP_Query $query Instance of WP_Query object.
	 */
	public function custom_query_filtering( $query ) {
		global $pagenow;

		$qv = &$query->query_vars;

		if ( is_admin() && 'edit.php' === $pagenow ) {

			if ( ! isset( $qv['meta_query'] ) ) {
				$qv['meta_query'] = array();
			}

			if ( ! empty( $_GET['filter-story'] ) ) {

				if ( 'is_featured' === $_GET['filter-story'] ) {
					$qv['meta_query'][] = array(
						'key'     => 'is_featured',
						'compare' => '=',
						'value'   => 'yes',
					);
				}

				if ( 'is_featured_parallax' === $_GET['filter-story'] ) {
					$qv['meta_query'][] = array(
						'key'     => 'is_featured_parallax',
						'compare' => '=',
						'value'   => 'yes',
					);
				}

			}


		}
	}

	/**
	 * Adding filtering link.
	 *
	 * @since 1.0.0
	 *
	 * @param WP_Query $wp_query Instance of WP_Query object.
	 */
	public function custom_filtering_query_for_listing( $wp_query ) {
		if ( is_admin() ) {
			$allowed = $this->get_allowed_post_types();

			if ( ! empty( $allowed ) ) {
				foreach ( $allowed as $val ) {
					add_filter( 'views_edit-' . $val, array( $this, 'add_views_link' ) );
				}
			}
		}
	}

	/**
	 * Adding views link.
	 *
	 * @since 1.0.0
	 *
	 * @param array $views Views.
	 */
	public function add_views_link( $views ) {
		$post_type = ( ( isset( $_GET['post_type'] ) && '' !== $_GET['post_type'] ) ? $_GET['post_type'] : 'post' );

		$meta_key = isset( $_GET['filter-story'] ) ? $_GET['filter-story'] : '';

		$count = $this->get_total_featured_count( $post_type, $meta_key );

		$class = ( isset( $_GET['featured'] ) && 'yes' === $_GET['featured'] ) ? 'current' : '';

		$args = array(
			'post_type'   	 => $post_type,
			'meta_key'       => $meta_key,
			'meta_value'     => 'yes',
			'post_status'    => array( 'publish', 'pending', 'draft', 'auto-draft', 'future', 'private', 'inherit', 'trash' ),
		);

		$url = add_query_arg( $args, admin_url( 'edit.php' ) );

		$views['featured'] = '<a href="' . esc_url( $url ) . '" class="' . esc_attr( $class ) . '" >'
			. esc_html__( 'Featured', 'ns-featured-posts' )
			. '<span class="count">'
			. ' (' . $count . ') '
			. '</span>'
			. '</a>';

		return $views;
	}

	/**
	 * Add column content in the featured column.
	 *
	 * @since 1.0.0
	 *
	 * @param string $column Current column.
	 * @param int    $id Post ID.
	 */
	public function add_featured_column_content( $column, $id ) {

		if ( 'story_featured_posts_col' === $column ) {
			$class = '';

			$classes = array( 'story_featured_posts_icon', 'story_featured' );

			$ns_featured = get_post_meta( $id, 'is_featured', true );

			if ( 'yes' === $ns_featured ) {
				$classes[] = 'selected';
			}

			$attributes = array(
				'class'          => $classes,
				'data-post_id'   => $id,
				'data-post_type' => get_post_type( $id ),
				'data-post_action' => 'nsstory_featured',
				'data-meta_key' => 'is_featured',
				'data-story_clase' => 'story_featured'
			);

			// Radio Mode.
			$uno_post_types = array('post');

			if ( in_array( get_post_type( $id ), $uno_post_types, true ) ) {
				$attributes['data-uno'] = '';
			}

			// Max posts.
			$max_posts = 3;
			$max_types = array('post');

			$attributes['data-max_posts'] = $max_posts;

			if ( in_array( get_post_type( $id ), $max_types, true ) && ! isset( $attributes['data-uno'] ) ) {
				$attributes['data-max_posts']  = $max_posts;
				$attributes['data-max_status'] = '';
			}

			echo '<a ' . $this->render_attr( $attributes, false ) . '><span class="ticked dashicons dashicons-yes-alt"></span><span class="not-ticked dashicons dashicons-marker"></span></a>';
		}

		if ( 'story_featured_parallax_posts_col' === $column ) {
			$class = '';

			$classes = array( 'story_featured_posts_icon', 'story_featured_parallax' );

			$ns_featured = get_post_meta( $id, 'is_featured_parallax', true );

			if ( 'yes' === $ns_featured ) {
				$classes[] = 'selected';
			}

			$attributes = array(
				'class'          => $classes,
				'data-post_id'   => $id,
				'data-post_type' => get_post_type( $id ),
				'data-post_action' => 'nsstory_featured',
				'data-meta_key' => 'is_featured_parallax',
				'data-story_clase' => 'story_featured_parallax'
			);

			// Radio Mode.
			$uno_post_types = array('post');

			if ( in_array( get_post_type( $id ), $uno_post_types, true ) ) {
				$attributes['data-uno'] = '';
			}

			// Max posts.
			$max_posts = 3;
			$max_types = array('post');

			$attributes['data-max_posts'] = $max_posts;

			if ( in_array( get_post_type( $id ), $max_types, true ) && ! isset( $attributes['data-uno'] ) ) {
				$attributes['data-max_posts']  = $max_posts;
				$attributes['data-max_status'] = '';
			}

			echo '<a ' . $this->render_attr( $attributes, false ) . '><span class="ticked dashicons dashicons-yes-alt"></span><span class="not-ticked dashicons dashicons-marker"></span></a>';
		}
	}

	/**
	 * Return allowed post types.
	 *
	 * @since 2.0.0
	 *
	 * @return array Allowed post types array.
	 */
	public function get_allowed_post_types() {
		$output = array();

		$posttypes_values = array( 'post', 'page' );

		if ( ! empty( $posttypes_values ) ) {
			$output = $posttypes_values;
		}

		return $output;
	}

	/**
	 * Render attributes.
	 *
	 * @since 2.0.0
	 *
	 * @param array $attributes Attributes.
	 * @param bool  $echo Whether to echo or not.
	 */
	public function render_attr( $attributes, $echo = true ) {
		if ( empty( $attributes ) ) {
			return;
		}

		$html = '';

		foreach ( $attributes as $name => $value ) {

			$esc_value = '';

			if ( 'class' === $name && is_array( $value ) ) {
				$value = join( ' ', array_unique( $value ) );
			}

			if ( false !== $value && 'href' === $name ) {
				$esc_value = esc_url( $value );

			} elseif ( false !== $value ) {
				$esc_value = esc_attr( $value );
			}

			$html .= false !== $value ? sprintf( ' %s="%s"', esc_html( $name ), $esc_value ) : esc_html( " {$name}" );
		}

		if ( ! empty( $html ) && true === $echo ) {
			echo $html;
		} else {
			return $html;
		}
	}


	/**
	 * Get total featured count.
	 *
	 * @since 1.0.0
	 *
	 * @param string $post_type Post type.
	 */
	public function get_total_featured_count( $post_type, $meta_key ) {
		$args = array(
			'post_type'      => $post_type,
			'posts_per_page' => -1,
			'meta_key'       => $meta_key,
			//'meta_key'       => 'is_featured',
			'meta_value'     => 'yes',
			'post_status'    => array( 'publish', 'pending', 'draft', 'auto-draft', 'future', 'private', 'inherit', 'trash' ),
		);

		$postlist = get_posts( $args );

		return count( $postlist );
	}

	/**
	 * Toggle status.
	 *
	 * @since 2.0.0
	 *
	 * @param int    $post_id Post ID.
	 * @param string $target_status Target status.
	 */
	private function toggle_status( $post_id, $target_status, $meta_key ) {
		if ( 'no' === $target_status ) {
			//delete_post_meta( $post_id, 'is_featured' );
			delete_post_meta( $post_id, $meta_key );
		} else {
			//update_post_meta( $post_id, 'is_featured', 'yes' );
			update_post_meta( $post_id, $meta_key, 'yes' );
		}
	}


	/**
	 * Get other posts IDs.
	 *
	 * @since 2.0.0.
	 *
	 * @param  int    $post_id   Post ID.
	 * @param  string $post_type Post type.
	 * @return array IDs.
	 */
	private function get_other_posts( $post_id, $post_type, $meta_key ) {
		$output = array();

		$qargs = array(
			'posts_per_page' => -1,
			'post__not_in'   => array( $post_id ),
			'meta_key'       => $meta_key,
			//'meta_key'       => 'is_featured',
			'meta_value'     => 'yes',
			'post_type'      => $post_type,
			'post_status'    => array( 'publish', 'pending', 'draft', 'auto-draft', 'future', 'private', 'inherit', 'trash' ),
		);

		$all_posts = get_posts( $qargs );

		if ( $all_posts ) {
			$output = wp_list_pluck( $all_posts, 'ID' );
		}

		return $output;
	}


	/**
	 * Function to handle AJAX request.
	 *
	 * @since 1.0.0
	 */
	public function ajax_handler_featured_toggle() {
		$output = array(
			'status' => false,
		);

		// Nonce check.
		$nonce = isset( $_POST['nonce'] ) ? $_POST['nonce'] : null; // phpcs:ignore WordPress.Security.NonceVerification

		if ( ! wp_verify_nonce( $nonce, 'ajax-nonce' ) ) {
			$output['message'] = esc_html__( 'Nonce verrification error.', 'ns-featured-posts' );

			wp_send_json( $output );
		}

		$uno = isset( $_POST['uno'] ) ? rest_sanitize_boolean( $_POST['uno'] ) : false;

		$max_posts  = isset( $_POST['max_posts'] ) ? absint( $_POST['max_posts'] ) : 0;
		$max_status = isset( $_POST['max_status'] ) ? rest_sanitize_boolean( $_POST['max_status'] ) : false;

		$ns_featured = isset( $_POST['ns_featured'] ) ? $_POST['ns_featured'] : null;

		$meta_key = isset( $_POST['meta_key'] ) ? $_POST['meta_key'] : null;

		$post_id = 0;

		if ( isset( $_POST['post_id'] ) ) {
			$post_id = (int) $_POST['post_id'];
		}

		$post_type = null;

		if ( isset( $_POST['post_type'] ) ) {
			$post_type = (string) $_POST['post_type'];
		}

		if ( ! empty( $post_id ) && ! empty( $post_type ) && null !== $ns_featured ) {
			// Good.
			if ( true === $max_status && 'yes' === $ns_featured ) {
				// Max mode enabled.
				$max_reached = false;

				$post_total = $this->get_total_featured_count( $post_type, $meta_key );

				if ( $post_total >= $max_posts ) {
					$max_reached = true;
				}

				if ( true === $max_reached ) {
					/* translators: %s: max posts number */
					$output['message'] = sprintf( esc_html__( 'Maximum %s posts can be set as featured.', 'ns-featured-posts' ), $max_posts );
					wp_send_json( $output );
				} else {
					$this->toggle_status( $post_id, $ns_featured, $meta_key );
				}
			} else {
				$this->toggle_status( $post_id, $ns_featured, $meta_key );
			}

			// Process uno mode.
			if ( true === $uno ) {
				$all_ids = $this->get_other_posts( $post_id, $post_type, $meta_key );

				if ( ! empty( $all_ids ) ) {
					foreach ( $all_ids as $item ) {
						//delete_post_meta( $item, 'is_featured' );
						//delete_post_meta( $item, $meta_key );
					}
				}
			}

			$output['status']  = true;
			$output['post_id'] = $post_id;
			$output['uno']     = $uno;
			$output['message'] = esc_html__( 'Post updated.', 'pvt' );

		}

		wp_send_json( $output );
	}

}





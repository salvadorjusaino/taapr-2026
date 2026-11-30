<?php
/**
 * @package rh-catalog
 * @author  Rental Hosting, LLC
 * @version 1.0
 * @license GPL v2 or later
 * @copyright 2022 Rental Hosting, LLC
 *
 * Plugin Name:  Rental Hosting
 * Description:  This plugin will scrape & display an online catalog from Point of Rental (hosted by Rental Hosting) within any WP website.
 * Version:      1.5
 * Plugin URI:   https://rentalhosting.com/
 * Author:       Rental Hosting, LLC
 * Author URI:   https://rentalhosting.com/
 * Text Domain:  rh-catalog
 * Requires PHP: 5.3.6
 *
 * This program is free software; you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation; either version 2 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
*/

//start session
add_action('init', 'start_session_init', 1);
function start_session_init() {
	// Define php version
	if (!defined('PHP_VERSION_ID')) {
		$version = explode('.', PHP_VERSION);
		define('PHP_VERSION_ID', ($version[0] * 10000 + $version[1] * 100 + $version[2]));
	} else {
		$version = PHP_VERSION_ID;
	}
	// Cookie parameters
	$maxlifetime = 0;
	$path = '/';
	$domain = '';
	$secure = true;
	$httponly = true;
	$samesite = 'lax';

	// Start the session if it doesn't exist
	if ($version < 50400) {
		if (session_id() == '') {
			session_set_cookie_params(array(
				'lifetime' => $maxlifetime,
				'/' => $path,
				'' => $domain,
				'secure' => $secure,
				'httponly' => $httponly,
				'samesite' => $samesite
			));
			session_start();
		}
	} else {
		if (!headers_sent() && session_status() !== PHP_SESSION_ACTIVE) {
			session_set_cookie_params($maxlifetime, $path.'; samesite='.$samesite, $domain, $secure, $httponly);
			session_start();
			function regenerate_session_id(){
				session_regenerate_id();
			}
		}
	}
}

if ( !defined('ABSPATH')) exit; // Exit if accessed directly

define( 'RH_PLUGIN_DIR', plugin_dir_path( __FILE__ ) );

// Required files for registering the post type and taxonomies.
require_once( ABSPATH . 'wp-load.php' );
require_once( ABSPATH . 'wp-includes/pluggable.php' );
require_once( ABSPATH . 'wp-includes/wp-db.php' );
//include the simple dom parser
include_once( RH_PLUGIN_DIR . 'includes/simple_html_dom.php');

//framework for admin
if( !class_exists('mijnpress_plugin_framework' ) ) {
	include( plugin_dir_path( __FILE__ ) . 'includes/mijnpress_plugin_framework.php' );
}

function register_rentalurl_settings() {
	//register our settings
	register_setting( 'rental-url-settings', 'rental_url_var' );
}

//define site url option setting
if (get_option('rental_url_var')) {
	$rental_catalog_global_url = get_option('rental_url_var');
	if (substr($rental_catalog_global_url, -1) != '/') {
		$rental_catalog_global_url .= '/';
	}
} else {
	$rental_catalog_global_url = '';
}

//set cookie for cart from host site
function set_cookie_session() {
	global $rental_catalog_global_url;
	$rentalhosting_call = wp_remote_get($rental_catalog_global_url);

	if ( !isset($_SESSION['clientcart']) ) {
		//make sure the output is what we are expecting
		if (empty($rentalhosting_call['cookies'])) {
			$_SESSION['clientcart'] = 'die';
			//custom_logs($rentalhosting_call);
		} else {
			$_SESSION['clientcart'] = $rentalhosting_call['cookies'];
		}
	}
	//debug logging - write to log
	//custom_logs($rentalhosting_call);
}

//error logging
function custom_logs($message) {
  if(is_array($message)) {
      $message = json_encode($message);
  }
	//wp-admin folder
  $file = fopen("debug_logs.log","a");
  fwrite($file, "\n" . date('Y-m-d h:i:s') . " :: Session ID " . session_id() . " :: " . $message);
  fclose($file);
}

class client_rental_catalog extends mijnpress_plugin_framework {
	function __construct() {
		$this->showcredits = true;
		$this->showcredits_fordevelopers = true;
		$this->all_plugins = true;
		$this->plugin_title = 'Catalog';
		$this->plugin_class = 'client_rental_catalog';
		$this->plugin_filename = 'rh-catalog/catalog.php';
		$this->plugin_config_url = 'plugins.php?page='.$this->plugin_filename;
	}

	/**
	 * Add to admin menu
	 */
	static function addPluginSubMenu_($title) {
		$plugin = new client_rental_catalog();
		$plugin->addPluginSubMenu( $plugin->plugin_title, array($plugin->plugin_class, 'admin_menu'), __FILE__);
		//call register settings function
		add_action( 'admin_init', 'register_rentalurl_settings' );
	}

	/**
	 * Additional links on the plugin page
	 */
	static function addPluginContent_($links, $file) {
		$plugin = new client_rental_catalog();
		$links = $plugin->addPluginContent( $plugin->plugin_filename, $links, $file, $plugin->plugin_config_url);
		return $links;
	}

	/**
	 * Shows the admin plugin page
	 */
	public static function admin_menu() {
		$plugin = new client_rental_catalog();
		$plugin->content_start();
		include(RH_PLUGIN_DIR . 'includes/page-content.php');
		$plugin->content_end();
	}
}

/**
 * Add a flag that will allow to flush the rewrite rules when needed.
 */
register_activation_hook( __FILE__, 'myplugin_activate_rh' );
function myplugin_activate_rh() {
  if ( ! get_option( 'myplugin_flush_rewrite_rules_flag' ) ) {
      add_option( 'myplugin_flush_rewrite_rules_flag', true );
  }
}

/**
 * Flush rewrite rules if the previously added flag exists,
 * and then remove the flag.
 */
add_action( 'init', 'myplugin_flush_rewrite_rules_maybe', 20 );
function myplugin_flush_rewrite_rules_maybe() {
  if ( get_option( 'myplugin_flush_rewrite_rules_flag' ) ) {
      flush_rewrite_rules();
      delete_option( 'myplugin_flush_rewrite_rules_flag' );
  }
}

/**
 * If admin show menu
 */
if(is_admin()) {
	add_action('admin_menu',  array( 'client_rental_catalog', 'addPluginSubMenu_') );
	add_filter('plugin_row_meta', array( 'client_rental_catalog', 'addPluginContent_'), 10, 2);
}

/**
 * Before template load, and shortcode on page exists modify head
 */
add_action( 'template_redirect', 'wpse_inspect_page_id' );
function wpse_inspect_page_id() {
	global $post;
	global $rental_catalog_global_url;

	if (get_option('rental_url_var')) {

		if( is_a( $post, 'WP_Post' ) && (has_shortcode( $post->post_content, 'pr_catalog') || has_shortcode( $post->post_content, 'pr_reviewcart') || has_shortcode( $post->post_content, 'pr_checkout') )) {
			//modify meta tags
			add_action( 'wp_head', 'add_meta_tags' , 9999 );

			//modify title tag
			add_filter( 'pre_get_document_title', 'add_new_title', 10 );
			add_filter( 'wp_title', 'add_new_title', 10 );

			//in case yoast seo is turned on
			add_filter( 'wpseo_title', 'add_new_title', 15 );

			//add jquery just in case its not included by theme
			add_action( 'wp_enqueue_script', 'load_jquery' );
			function load_jquery() {
				wp_enqueue_script( 'jquery' );
			}
			//load additional css and scripts
			wp_deregister_script('jquery');
			wp_enqueue_script('jquery', '//ajax.googleapis.com/ajax/libs/jquery/3.6.0/jquery.min.js', array(), null, true);
			wp_enqueue_style('fontawesome', '//cdnjs.cloudflare.com/ajax/libs/font-awesome/5.11.2/css/all.css', '5.11.2', 'all');
			wp_enqueue_style('porstyle', $rental_catalog_global_url . 'porstyle-plugin.css', '1.0', 'all');
			wp_enqueue_style('lightboxmin', $rental_catalog_global_url . 'lightbox.min.css', '1.0', 'all');
			wp_enqueue_style('slickcarousel', $rental_catalog_global_url . 'slick-carousel.css', '1.0', 'all');
			wp_enqueue_script('lightboxmin', $rental_catalog_global_url . 'lightbox.min.js', array('jquery'), '1.0');
			wp_enqueue_script('slickcarouselmin', $rental_catalog_global_url . 'slick-carousel.min.js', array('jquery'), '1.0');
			wp_enqueue_script('slick-carousel', $rental_catalog_global_url . 'slick-carousel.js', array('jquery'), '1.0');
			wp_enqueue_script('pagingcontainer', $rental_catalog_global_url . 'porscripts-plugin.js', array('jquery'), '1.0');
			wp_enqueue_script('catalogsearch', plugins_url('/js/catalogscript.js', __FILE__), array('jquery'), '1.0');
		}
	}
}

/**
 * WP Handle Ajax request and return search HTML from original domain
 */
add_action( 'wp_ajax_search_action', 'search_action' );
add_action( 'wp_ajax_nopriv_search_action', 'search_action' );
function search_action() {
	global $wpdb;
	global $rental_catalog_global_url;

  // A default response holder, which will have data for sending back to our js file
  $response = array(
  	'error' => false,
  );

  // error message to the form with JS
  if ((trim($_POST['search']) == '') || (empty($_POST['search']))) {
  	$response['error'] = true;
  	$response['content'] = 'Please enter a value.';
  	// Exit here, for not processing further because of the error
  	wp_send_json($response);
  } else {
		if (isset($_POST['page_num']) && isset($_POST['search'])) {
			//pagination
			$searchDomain = $rental_catalog_global_url . 'search.asp?search=' . $_POST['search'] . '&curpage=' . $_POST['page_num'];
		} else if (isset($_POST['search'])) {
			//search
			$searchDomain = $rental_catalog_global_url . 'search.asp?search=' . $_POST['search'];
		} else {
			$response['error'] = true;
    		$response['content'] = 'No values set.';
    	// Exit here, for not processing further because of the error
    	wp_send_json($response);
		}

		$catalogDomain = $rental_catalog_global_url;

		try {
			$curl = curl_init();
			curl_setopt($curl, CURLOPT_SSL_VERIFYPEER, FALSE);
			curl_setopt($curl, CURLOPT_HEADER, false);
			curl_setopt($curl, CURLOPT_FOLLOWLOCATION, true);
			curl_setopt($curl, CURLOPT_URL, $searchDomain);
			curl_setopt($curl, CURLOPT_REFERER, $searchDomain);
			curl_setopt($curl, CURLOPT_RETURNTRANSFER, TRUE);
			$str = curl_exec($curl);
			curl_close($curl);

			$html = new simple_html_dom();
			$html->load($str);
		} catch (\Exception $e) {
			$response['error'] = true;
			$response['content'] = 'Caught exception: ' .  $e->getMessage();

			wp_send_json($response);
			exit;
		}

    //potential paths from catalog
		$catalogRentalsPath = 'scategory';
		$catalogRentalPath = 'category';
		$catalogRentalProductPath = 'product';
		$catalogRentalEquipmentRentalsPath = 'equipment-rentals';
		$catalogRentalEventRentalsPath = 'event-rentals';
		$catalogRentalPartyRentalsPath = 'party-rentals';
		$catalogRentalNewEquipmentSalesPath = 'new-equipment-sales';
		$catalogRentalUsedEquipmentSalesPath = 'used-equipment-sales';
		$catalogRentalCategoryUsedSalesPath = 'category-used-sales';
		$catalogRentalProductUsedSalesPath = 'product-used-sales';

		// get only the main content - ignore the form and navigation
		$doc = $html->find('div.catalog-wrap', 0);

		// find all images and add original domain
		foreach ($doc->find('img[src]') as $a) {
			$src = $a->src;
			$a->src = $catalogDomain . $src;
		}

		//find url for catalog
		$ourDomain = get_site_url() . '/';
		$query_catalog = $wpdb->get_results( "SELECT post_name FROM {$wpdb->posts} where post_content like '%[pr_catalog]%' and post_type = 'page'");
		$catalogURL = $ourDomain . $query_catalog[0]->post_name . '/';
		$ourURL = $ourDomain . $query_catalog[0]->post_name . '/';
		$ourURLCatalog = $ourDomain . 'catalog/';

		//find url for review cart and checkout
		$query_cart = $wpdb->get_results( "SELECT post_name FROM {$wpdb->posts} where post_content like '%[pr_reviewcart]%' and post_type = 'page'");
		$reviewcartURL = $ourDomain . $query_cart[0]->post_name . '/';
		$query_checkout = $wpdb->get_results( "SELECT post_name FROM {$wpdb->posts} where post_content like '%[pr_checkout]%' and post_type = 'page'");
		$checkoutURL = $ourDomain . $query_checkout[0]->post_name . '/';

		//set all hrefs
		foreach ($doc->find('a[href]') as $a) {
			$href = $a->href;
			//view cart link
			if (strpos($href, 'revieworder') !== false) {
				$a->href = $reviewcartURL;
			//check out link
			} else if (strpos($href, 'checkout') !== false) {
				$a->href = $checkoutURL;
			//every other href
			} else if (strpos($href, $catalogRentalsPath) !== false) {
				$a->href = $ourURL . str_replace('catalog', $catalogRentalsPath, $href);
			} elseif (strpos($href, $catalogRentalPath) !== false) {
				$a->href = $ourURL . str_replace('catalog', $catalogRentalPath, $href);
			} elseif (strpos($href, $catalogRentalProductPath) !== false) {
				$a->href = $ourURL . str_replace('catalog', $catalogRentalProductPath, $href);
			} elseif (strpos($href, $catalogRentalEquipmentRentalsPath) !== false) {
				$a->href = $ourURLCatalog . $catalogRentalEquipmentRentalsPath;
			} elseif (strpos($href, $catalogRentalEventRentalsPath) !== false) {
				$a->href = $ourURLCatalog . $catalogRentalEventRentalsPath;
			} elseif (strpos($href, $catalogRentalPartyRentalsPath) !== false) {
				$a->href = $ourURLCatalog . $catalogRentalPartyRentalsPath;
			} elseif (strpos($href, $catalogRentalNewEquipmentSalesPath) !== false) {
				$a->href = $ourURLCatalog . $catalogRentalNewEquipmentSalesPath;
			} elseif (strpos($href, $catalogRentalUsedEquipmentSalesPath) !== false) {
				$a->href = $ourURLCatalog . $catalogRentalUsedEquipmentSalesPath;
			} else {
				$a->href = $ourURL . str_replace('catalog', 'undefined', $href);
			}
		}

		//since this is json we are passing back modify the html
		//follow https://www.thorntech.com/2012/07/4-things-you-must-do-when-putting-html-in-json/ if there are changes
		if (!empty($pagination_replace)) {
			$singlequotes = str_replace("'", "\"",$pagination_replace);
		} else {
			$singlequotes = str_replace("'", "\"",$doc);
		}

		$response['content'] = $singlequotes;

  		wp_send_json($response);
		exit;
	}
}

/**
 * WP Handle Ajax request and return add to cart HTML from original domain
 */
add_action( 'wp_ajax_addtocart_action', 'addtocart_action' );
add_action( 'wp_ajax_nopriv_addtocart_action', 'addtocart_action' );
function addtocart_action() {
	//pass cart url
	global $wpdb;
	global $rental_catalog_global_url;
	$query_cart = $wpdb->get_results( "SELECT post_name FROM {$wpdb->posts} where post_content like '%[pr_reviewcart]%' and post_type = 'page'");
	$cart_post_name = isset($query_cart[0]) ? $query_cart[0]->post_name : '';

	// A default response holder, which will have data for sending back to our js file
  $response = array(
  	'error' => false,
		'cartURL' => $cart_post_name
  );

	set_cookie_session();

	$current_cookie = $_SESSION['clientcart'];

	//are we getting the response back we are expecting?
	if ($current_cookie == 'die') {
		$response['error'] = true;
	  $response['content'] = 'There was an issue setting the cart content, please contact the administrator.';
		//send back response to ajax
		wp_send_json($response);
		exit;
	}

	$URL_arg = '';
	$FirstOne = true;
	foreach ($_POST as $key => $value) {
	  if ($FirstOne) {
	  	$URL_arg = $URL_arg . $key . '=' . urlencode($value);
	  	$FirstOne = false;
	  } else {
	  	$URL_arg = $URL_arg . '&' . $key . '=' . urlencode($value);
	  }
	}
	if ($_POST['urltopull'] == 'checkout') {
		$cartURL = $rental_catalog_global_url . 'checkout.asp';
	} else {
		$cartURL = $rental_catalog_global_url . 'addToCartSuggested.asp';
	}

	$cartresponse = wp_remote_post( $cartURL, array(
	  	'method'		=> 'POST',
	  	'timeout'		=> 45,
	  	'redirection'	=> 5,
	  	'httpversion'	=> '1.0',
	  	'blocking'		=> true,
	  	'headers'		=> array(),
	  	'body'			=> $URL_arg,
	  	'cookies'		=> $current_cookie
  		)
	);

	if ( is_wp_error( $cartresponse ) ) {
		//return an error and js will alert it
		$response['error'] = true;
	  $response['content'] = $cartresponse->get_error_message();
	} else {
		$response['content'] = $cartresponse;
	}

	wp_send_json($response);
	exit;
}

/**
 * WP Handle Ajax request and return add to cart HTML from original domain
 */
add_action( 'wp_ajax_validateorder_action', 'validateorder_action' );
add_action( 'wp_ajax_nopriv_validateorder_action', 'validateorder_action' );
function validateorder_action() {
	//required to query
	global $wpdb;
	global $rental_catalog_global_url;
  // A default response holder, which will have data for sending back to our js file
  $response = array(
  	'error' => false,
  );

	$URL_arg = '';
	$FirstOne = true;
	foreach ($_POST as $key => $value) {
	  if ($FirstOne) {
	  $URL_arg = $URL_arg . $key . '=' . $value;
	  $FirstOne = false;
	  } else {
	  $URL_arg = $URL_arg . '&' . $key . '=' . urlencode($value);
	  }
	}
	$cartURL = $rental_catalog_global_url . 'validateorder.asp';

	$current_cookie = $_SESSION['clientcart'];

	$cartresponse = wp_remote_post( $cartURL, array(
	  	'method'		=> 'POST',
	  	'timeout'		=> 45,
	  	'redirection'	=> 5,
	  	'httpversion'	=> '1.0',
	  	'blocking'		=> true,
	  	'headers'		=> array(),
	  	'body'			=> $URL_arg,
	  	'cookies'		=> $current_cookie
	  	)
	);

	if ( is_wp_error( $cartresponse ) ) {
		//return an error and js will alert it
		$response['error'] = true;
	  $response['content'] = $cartresponse->get_error_message();
	} else {
		$cart_response = $cartresponse['body'];

		if (strpos(strtolower($cart_response), "quote request confirmation") !== false) {
			session_destroy();
		}

		$html = new simple_html_dom(); // create new parser instance
		$html->load($cart_response); // load and parse previous result

		//set current domain path
		$ourDomain = get_site_url() . '/';
		$query_catalog = $wpdb->get_results( "SELECT post_name FROM {$wpdb->posts} where post_content like '%[pr_catalog]%' and post_type = 'page'");
		$ourURL = $ourDomain . $query_catalog[0]->post_name . '/';
		$ourURLCatalog = $ourDomain . 'catalog/';

		$page_url = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
		$url_path = explode('/', trim($page_url, '/'));
		$praction = isset($url_path[1]) ? $url_path[1] : '';
		$prcat = isset($url_path[2]) ? $url_path[2] : '';
		$prsec = isset($url_path[3]) ? $url_path[3] : '';

		//set the path to the off site catalog
		$catalogDomain = $rental_catalog_global_url;
		$catalogURL = $catalogDomain  . 'catalog';

		//potential paths from catalog
		$catalogRentalsPath = 'scategory';
		$catalogRentalPath = 'category';
		$catalogRentalProductPath = 'product';
		$catalogRentalEquipmentRentalsPath = 'equipment-rentals';
		$catalogRentalEventRentalsPath = 'event-rentals';
		$catalogRentalPartyRentalsPath = 'party-rentals';
		$catalogRentalNewEquipmentSalesPath = 'new-equipment-sales';
		$catalogRentalUsedEquipmentSalesPath = 'used-equipment-sales';
		$catalogRentalCategoryUsedSalesPath = 'category-used-sales';
		$catalogRentalProductUsedSalesPath = 'product-used-sales';

		if ($praction == $catalogRentalsPath) {
			$currentURL = $catalogDomain . $praction . '/' . $prcat . '/' . $prsec;
		} elseif ($praction == $catalogRentalPath) {
			$currentURL = $catalogDomain. $praction . '/' . $prcat . '/' . $prsec;
		} elseif ($praction == $catalogRentalProductPath) {
			$currentURL = $catalogDomain. $praction . '/' . $prcat . '/' . $prsec;
		} elseif ($praction == $catalogRentalEquipmentRentalsPath) {
			$currentURL = $catalogDomain. $catalogRentalEquipmentRentalsPath;
		} elseif ($praction == $catalogRentalPartyRentalsPath) {
			$currentURL = $catalogDomain. $catalogRentalPartyRentalsPath;
		} elseif ($praction == $catalogRentalEventRentalsPath) {
			$currentURL = $catalogDomain. $catalogRentalEventRentalsPath;
		} elseif ($praction == $catalogRentalNewEquipmentSalesPath) {
			$currentURL = $catalogDomain. $catalogRentalNewEquipmentSalesPath;
		} elseif ($praction == $catalogRentalUsedEquipmentSalesPath) {
			$currentURL = $catalogDomain. $catalogRentalUsedEquipmentSalesPath;
		} elseif ($praction == $catalogRentalCategoryUsedSalesPath) {
			$currentURL = $catalogDomain. $catalogRentalCategoryUsedSalesPath . '/' . $prcat . '/' . $prsec;
		} elseif ($praction == $catalogRentalProductUsedSalesPath) {
			$currentURL = $catalogDomain. $catalogRentalProductUsedSalesPath . '/' . $prcat . '/' . $prsec;
		} elseif ($prcat == '' ) {
			$currentURL = $catalogURL;
		} else {
			$currentURL = $catalogDomain;
		}

		// get top wrapper div element
		$doc = $html->find('div.catalog-wrap', 0);

		// find all images and add original domain
		foreach ($doc->find('img[src]') as $a) {
			$src = $a->src;
			$a->src = $catalogDomain . $src;
		}

		//find url for review cart and checkout
		$query_cart = $wpdb->get_results( "SELECT post_name FROM {$wpdb->posts} where post_content like '%[pr_reviewcart]%' and post_type = 'page'");
		$reviewcartURL = $ourDomain . $query_cart[0]->post_name . '/';
		$query_checkout = $wpdb->get_results( "SELECT post_name FROM {$wpdb->posts} where post_content like '%[pr_checkout]%' and post_type = 'page'");
		$checkoutURL = $ourDomain . $query_checkout[0]->post_name . '/';

		//set all hrefs
		foreach ($doc->find('a[href]') as $a) {
			$href = $a->href;
			//view cart link
			if (strpos($href, 'revieworder') !== false) {
				$a->href = $reviewcartURL;
			//check out link
			} else if (strpos($href, 'checkout') !== false) {
				$a->href = $checkoutURL;
			//every other href
			} else if (strpos($href, $catalogRentalsPath) !== false) {
				$a->href = $ourURL . str_replace('catalog', $catalogRentalsPath, $href);
			} elseif (strpos($href, $catalogRentalPath) !== false) {
				$a->href = $ourURL . str_replace('catalog', $catalogRentalPath, $href);
			} elseif (strpos($href, $catalogRentalProductPath) !== false) {
				$a->href = $ourURL . str_replace('catalog', $catalogRentalProductPath, $href);
			} elseif (strpos($href, $catalogRentalEquipmentRentalsPath) !== false) {
				$a->href = $ourURLCatalog . $catalogRentalEquipmentRentalsPath;
			} elseif (strpos($href, $catalogRentalEventRentalsPath) !== false) {
				$a->href = $ourURLCatalog . $catalogRentalEventRentalsPath;
			} elseif (strpos($href, $catalogRentalPartyRentalsPath) !== false) {
				$a->href = $ourURLCatalog . $catalogRentalPartyRentalsPath;
			} elseif (strpos($href, $catalogRentalNewEquipmentSalesPath) !== false) {
				$a->href = $ourURLCatalog . $catalogRentalNewEquipmentSalesPath;
			} elseif (strpos($href, $catalogRentalUsedEquipmentSalesPath) !== false) {
				$a->href = $ourURLCatalog . $catalogRentalUsedEquipmentSalesPath;
			} else {
				$a->href = $ourURL . str_replace('catalog', 'undefined', $href);
			}
		}

		$singlequotes = str_replace("'", "\"",$doc);
		$response['content'] = $singlequotes;
	}

	wp_send_json($response);
	exit;

}

/**
 * Fetch the review cart content
 */
function fetch_cart () {

	//required to query
	global $wpdb;
	global $rental_catalog_global_url;

	$URL_arg = '';
	$cartURL = $rental_catalog_global_url . 'revieworder.asp';

	$current_cookie = $_SESSION['clientcart'];

	$cartresponse = wp_remote_get( $cartURL, array(
	  	'method'		=> 'GET',
	  	'timeout'		=> 45,
	  	'redirection'	=> 5,
	  	'httpversion'	=> '1.0',
	  	'blocking'		=> true,
	  	'headers'		=> array(),
	  	'body'			=> $URL_arg,
	  	'cookies'		=> $current_cookie
	  	)
	);

	if ( is_wp_error( $cartresponse ) ) {
		$response = $cartresponse->get_error_message();
		return array('doc' => $response, 'desc' => '', 'keywords' => '', 'titletag' => '');
	} else {
		$response = $cartresponse['body'];
		//set current domain path
		$ourDomain = get_site_url() . '/';
		$query_catalog = $wpdb->get_results( "SELECT post_name FROM {$wpdb->posts} where post_content like '%[pr_catalog]%' and post_type = 'page'");
		$ourURL = $ourDomain . $query_catalog[0]->post_name . '/';
		$ourURLCatalog = $ourDomain . 'catalog/';


		$page_url = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
		$url_path = explode('/', trim($page_url, '/'));
		$praction = isset($url_path[1]) ? $url_path[1] : '';
		$prcat = isset($url_path[2]) ? $url_path[2] : '';
		$prsec = isset($url_path[3]) ? $url_path[3] : '';

		//set the path to the off site catalog
		$catalogDomain = $rental_catalog_global_url;
		$catalogURL = $catalogDomain  . 'catalog';

		//potential paths from catalog
		$catalogRentalsPath = 'scategory';
		$catalogRentalPath = 'category';
		$catalogRentalProductPath = 'product';
		$catalogRentalEquipmentRentalsPath = 'equipment-rentals';
		$catalogRentalEventRentalsPath = 'event-rentals';
		$catalogRentalPartyRentalsPath = 'party-rentals';
		$catalogRentalNewEquipmentSalesPath = 'new-equipment-sales';
		$catalogRentalUsedEquipmentSalesPath = 'used-equipment-sales';
		$catalogRentalCategoryUsedSalesPath = 'category-used-sales';
		$catalogRentalProductUsedSalesPath = 'product-used-sales';

		if ($praction == $catalogRentalsPath) {
			$currentURL = $catalogDomain . $praction . '/' . $prcat . '/' . $prsec;
		} elseif ($praction == $catalogRentalPath) {
			$currentURL = $catalogDomain. $praction . '/' . $prcat . '/' . $prsec;
		} elseif ($praction == $catalogRentalProductPath) {
			$currentURL = $catalogDomain. $praction . '/' . $prcat . '/' . $prsec;
		} elseif ($praction == $catalogRentalEquipmentRentalsPath) {
			$currentURL = $catalogDomain. $catalogRentalEquipmentRentalsPath;
		} elseif ($praction == $catalogRentalPartyRentalsPath) {
			$currentURL = $catalogDomain. $catalogRentalPartyRentalsPath;
		} elseif ($praction == $catalogRentalEventRentalsPath) {
			$currentURL = $catalogDomain. $catalogRentalEventRentalsPath;
		} elseif ($praction == $catalogRentalNewEquipmentSalesPath) {
			$currentURL = $catalogDomain. $catalogRentalNewEquipmentSalesPath;
		} elseif ($praction == $catalogRentalUsedEquipmentSalesPath) {
			$currentURL = $catalogDomain. $catalogRentalUsedEquipmentSalesPath;
		} elseif ($praction == $catalogRentalCategoryUsedSalesPath) {
			$currentURL = $catalogDomain. $catalogRentalCategoryUsedSalesPath . '/' . $prcat . '/' . $prsec;
		} elseif ($praction == $catalogRentalProductUsedSalesPath) {
			$currentURL = $catalogDomain. $catalogRentalProductUsedSalesPath . '/' . $prcat . '/' . $prsec;
		} elseif ($prcat == '' ) {
			$currentURL = $catalogURL;
		} else {
			$currentURL = $catalogDomain;
		}


		$html = new simple_html_dom(); // create new parser instance
		$html->load($response); // load and parse previous result

		// get top wrapper div element
		$doc = $html->find('div', 0);

		// find all images and add original domain
		foreach ($doc->find('img[src]') as $a) {
			$src = $a->src;
			$a->src = $catalogDomain . $src;
		}

		//find url for review cart and checkout
		$query_cart = $wpdb->get_results( "SELECT post_name FROM {$wpdb->posts} where post_content like '%[pr_reviewcart]%' and post_type = 'page'");
		$reviewcartURL = $ourDomain . $query_cart[0]->post_name . '/';
		$query_checkout = $wpdb->get_results( "SELECT post_name FROM {$wpdb->posts} where post_content like '%[pr_checkout]%' and post_type = 'page'");
		$checkoutURL = $ourDomain . $query_checkout[0]->post_name . '/';

		//set all hrefs
		foreach ($doc->find('a[href]') as $a) {
			$href = $a->href;
			//view cart link
			if (strpos($href, 'revieworder') !== false) {
				$a->href = $reviewcartURL;
			//check out link
			} else if (strpos($href, 'checkout') !== false) {
				$a->href = $checkoutURL;
			//every other href
			} else if (strpos($href, $catalogRentalsPath) !== false) {
				$a->href = $ourURL . str_replace('catalog', $catalogRentalsPath, $href);
			} elseif (strpos($href, $catalogRentalPath) !== false) {
				$a->href = $ourURL . str_replace('catalog', $catalogRentalPath, $href);
			} elseif (strpos($href, $catalogRentalProductPath) !== false) {
				$a->href = $ourURL . str_replace('catalog', $catalogRentalProductPath, $href);
			} elseif (strpos($href, $catalogRentalEquipmentRentalsPath) !== false) {
				$a->href = $ourURLCatalog . $catalogRentalEquipmentRentalsPath;
			} elseif (strpos($href, $catalogRentalEventRentalsPath) !== false) {
				$a->href = $ourURLCatalog . $catalogRentalEventRentalsPath;
			} elseif (strpos($href, $catalogRentalPartyRentalsPath) !== false) {
				$a->href = $ourURLCatalog . $catalogRentalPartyRentalsPath;
			} elseif (strpos($href, $catalogRentalNewEquipmentSalesPath) !== false) {
				$a->href = $ourURLCatalog . $catalogRentalNewEquipmentSalesPath;
			} elseif (strpos($href, $catalogRentalUsedEquipmentSalesPath) !== false) {
				$a->href = $ourURLCatalog . $catalogRentalUsedEquipmentSalesPath;
			} else {
				$a->href = $ourURL . str_replace('catalog', 'undefined', $href);
			}
		}

		//set header information
		$titleTag = $html->find('title', 0);
		$DescMetaTag = $html->find('meta[name=description]', 0);
		$DescMetaKeywords = $html->find('meta[name=keywords]', 0);

		// Handle empty cart cookie
		$emptycartid = 'EmptyCart';
		$cartisempty = $html->find("div[id=$emptycartid]", 0);
		if (isset($cartisempty)) {
			// Unset all of the session variables.
			$_SESSION = array();
			if (ini_get("session.use_cookies")) {
				$params = session_get_cookie_params();
				setcookie(session_name(), '', time() - (86400 * 30), "/","");
			}
			session_destroy();
		}

		//if the form exists then modify it
		$addtocart_form = $html->find('form#revieworder', 0);
		//var_dump($addtocart_form);
		if (isset($addtocart_form)) {
			//replace checkout button
			$html->find('input[value=Continue Shopping]', 0)->outertext = '';
			$html->find('input[value=Go To Check-Out]', 0)->outertext = '';

			//change the action
			$html->find('form#revieworder', 0)->action = esc_url(admin_url('admin-ajax.php'));
			$html->find('form#revieworder', 0)->innertext .= '<input type="hidden" name="action" value="addtocart_action"><input type="hidden" name="urltopull" value="checkout">';
			$html->find('form#revieworder', 0)->outertext .= '<a href="' . $checkoutURL . '" style="padding-right: 20px;"><button>Go To Check-Out</button></a> <button onclick="history.go(-2)">Continue Shopping </button>';
		}

		return array('doc' => $doc, 'desc' => $DescMetaTag, 'keywords' => $DescMetaKeywords, 'titletag' => $titleTag);
		$html->clear();
		unset($html);
	}

}

/**
 * Fetch the checkout content
 */
function fetch_checkout () {
	global $wpdb;
	global $rental_catalog_global_url;

	$URL_arg = '';
	$FirstOne = true;
	foreach ($_POST as $key => $value) {
	  if ($FirstOne) {
		$URL_arg = $URL_arg . $key . '=' . $value;
		$FirstOne = false;
	  } else {
		$URL_arg = $URL_arg . '&' . $key . '=' . $value;
	  }
	}
	$cartURL = $rental_catalog_global_url . 'checkout.asp';

	$current_cookie = $_SESSION['clientcart'];

	$cartresponse = wp_remote_get( $cartURL, array(
	  	'method'		=> 'GET',
	  	'timeout'		=> 45,
	  	'redirection'	=> 5,
	  	'httpversion'	=> '1.0',
	  	'blocking'		=> true,
	  	'headers'		=> array(),
	  	'body'			=> $URL_arg,
	  	'cookies'		=> $current_cookie
	  	)
	);

	if ( is_wp_error( $cartresponse ) ) {
		$response = $cartresponse->get_error_message();
		return array('doc' => $response, 'desc' => '', 'keywords' => '', 'titletag' => '');
	} else {
		$response = $cartresponse['body'];

		//set current domain path
		$ourDomain = get_site_url() . '/';
		$query_catalog = $wpdb->get_results( "SELECT post_name FROM {$wpdb->posts} where post_content like '%[pr_catalog]%' and post_type = 'page'");
		$ourURL = $ourDomain . $query_catalog[0]->post_name . '/';
		$ourURLCatalog = $ourDomain . 'catalog/';


		$page_url = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
		$url_path = explode('/', trim($page_url, '/'));
		$praction = isset($url_path[1]) ? $url_path[1] : '';
		$prcat = isset($url_path[2]) ? $url_path[2] : '';
		$prsec = isset($url_path[3]) ? $url_path[3] : '';

		//set the path to the off site catalog
		$catalogDomain = $rental_catalog_global_url;
		$catalogURL = $catalogDomain  . 'catalog';

		//potential paths from catalog
		$catalogRentalsPath = 'scategory';
		$catalogRentalPath = 'category';
		$catalogRentalProductPath = 'product';
		$catalogRentalEquipmentRentalsPath = 'equipment-rentals';
		$catalogRentalEventRentalsPath = 'event-rentals';
		$catalogRentalPartyRentalsPath = 'party-rentals';
		$catalogRentalNewEquipmentSalesPath = 'new-equipment-sales';
		$catalogRentalUsedEquipmentSalesPath = 'used-equipment-sales';
		$catalogRentalCategoryUsedSalesPath = 'category-used-sales';
		$catalogRentalProductUsedSalesPath = 'product-used-sales';

		if ($praction == $catalogRentalsPath) {
			$currentURL = $catalogDomain . $praction . '/' . $prcat . '/' . $prsec;
		} elseif ($praction == $catalogRentalPath) {
			$currentURL = $catalogDomain. $praction . '/' . $prcat . '/' . $prsec;
		} elseif ($praction == $catalogRentalProductPath) {
			$currentURL = $catalogDomain. $praction . '/' . $prcat . '/' . $prsec;
		} elseif ($praction == $catalogRentalEquipmentRentalsPath) {
			$currentURL = $catalogDomain. $catalogRentalEquipmentRentalsPath;
		} elseif ($praction == $catalogRentalPartyRentalsPath) {
			$currentURL = $catalogDomain. $catalogRentalPartyRentalsPath;
		} elseif ($praction == $catalogRentalEventRentalsPath) {
			$currentURL = $catalogDomain. $catalogRentalEventRentalsPath;
		} elseif ($praction == $catalogRentalNewEquipmentSalesPath) {
			$currentURL = $catalogDomain. $catalogRentalNewEquipmentSalesPath;
		} elseif ($praction == $catalogRentalUsedEquipmentSalesPath) {
			$currentURL = $catalogDomain. $catalogRentalUsedEquipmentSalesPath;
		} elseif ($praction == $catalogRentalCategoryUsedSalesPath) {
			$currentURL = $catalogDomain. $catalogRentalCategoryUsedSalesPath . '/' . $prcat . '/' . $prsec;
		} elseif ($praction == $catalogRentalProductUsedSalesPath) {
			$currentURL = $catalogDomain. $catalogRentalProductUsedSalesPath . '/' . $prcat . '/' . $prsec;
		} elseif ($prcat == '' ) {
			$currentURL = $catalogURL;
		} else {
			$currentURL = $catalogDomain;
		}

		$html = new simple_html_dom(); // create new parser instance
		$html->load($response); // load and parse previous result

		// get top wrapper div element
		$doc = $html->find('div', 0);

		// find all images and add original domain
		foreach ($doc->find('img[src]') as $a) {
			$src = $a->src;
			$a->src = $catalogDomain . $src;
		}

		// find all images and add original domain
		foreach ($doc->find('script[src]') as $a) {
			$src = $a->src;
			$a->src = $catalogDomain . $src;
		}

		//find url for review cart and checkout
		$query_cart = $wpdb->get_results( "SELECT post_name FROM {$wpdb->posts} where post_content like '%[pr_reviewcart]%' and post_type = 'page'");
		$reviewcartURL = $ourDomain . $query_cart[0]->post_name . '/';
		$query_checkout = $wpdb->get_results( "SELECT post_name FROM {$wpdb->posts} where post_content like '%[pr_checkout]%' and post_type = 'page'");
		$checkoutURL = $ourDomain . $query_checkout[0]->post_name . '/';

		//set all hrefs
		foreach ($doc->find('a[href]') as $a) {
			$href = $a->href;
			//view cart link
			if (strpos($href, 'revieworder') !== false) {
				$a->href = $reviewcartURL;
			} else if (strpos($href, 'reviewOrder') !== false) {
				$a->href = $reviewcartURL;
			//check out link
			} else if (strpos($href, 'checkout') !== false) {
				$a->href = $checkoutURL;
			//every other href
			} else if (strpos($href, $catalogRentalsPath) !== false) {
				$a->href = $ourURL . str_replace('catalog', $catalogRentalsPath, $href);
			} elseif (strpos($href, $catalogRentalPath) !== false) {
				$a->href = $ourURL . str_replace('catalog', $catalogRentalPath, $href);
			} elseif (strpos($href, $catalogRentalProductPath) !== false) {
				$a->href = $ourURL . str_replace('catalog', $catalogRentalProductPath, $href);
			} elseif (strpos($href, $catalogRentalEquipmentRentalsPath) !== false) {
				$a->href = $ourURLCatalog . $catalogRentalEquipmentRentalsPath;
			} elseif (strpos($href, $catalogRentalEventRentalsPath) !== false) {
				$a->href = $ourURLCatalog . $catalogRentalEventRentalsPath;
			} elseif (strpos($href, $catalogRentalPartyRentalsPath) !== false) {
				$a->href = $ourURLCatalog . $catalogRentalPartyRentalsPath;
			} elseif (strpos($href, $catalogRentalNewEquipmentSalesPath) !== false) {
				$a->href = $ourURLCatalog . $catalogRentalNewEquipmentSalesPath;
			} elseif (strpos($href, $catalogRentalUsedEquipmentSalesPath) !== false) {
				$a->href = $ourURLCatalog . $catalogRentalUsedEquipmentSalesPath;
			} else {
				$a->href = $ourURL . str_replace('catalog', 'undefined', $href);
			}
		}

		//set header information
		$titleTag = $html->find('title', 0);
		$DescMetaTag = $html->find('meta[name=description]', 0);
		$DescMetaKeywords = $html->find('meta[name=keywords]', 0);

		// Handle empty cart cookie
		$emptycartid = 'EmptyCart';
		$cartisempty = $html->find("div[id=$emptycartid]", 0);
		if (isset($cartisempty)) {
			// Unset all of the session variables.
			$_SESSION = array();
			if (ini_get("session.use_cookies")) {
				$params = session_get_cookie_params();
				setcookie(session_name(), '', time() - (86400 * 30), "/","");
			}
			session_destroy();
		}

		//if the form exists then modify it
		$checkout_form = $html->find('form[name="customerform"]', 0);
		if (isset($checkout_form)) {
			//change the action
			$html->find('form[name="customerform"]', 0)->action = esc_url(admin_url('admin-ajax.php'));
			$html->find('form[name="customerform"]', 0)->innertext .= '<input type="hidden" name="action" value="validateorder_action">';
		}

		return array('doc' => $doc, 'desc' => $DescMetaTag, 'keywords' => $DescMetaKeywords, 'titletag' => $titleTag);

		$html->clear();
		unset($html);
	}

}

/**
 * Fetch the catalog content
 */
function fetch_catalog () {

	//required to get the current page/post URL
	global $wp, $post, $page_id_meta, $wpdb;
	global $rental_catalog_global_url;

	//set current domain path
	$ourDomain = get_site_url() . '/';
	$findPost = home_url( $wp->request );
	$findParts = explode('/', $findPost);
	$ourURL = $ourDomain . $findParts[3] . '/';
	$ourURLCatalog = $ourDomain . 'catalog/';

	$page_url = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
	$url_path = explode('/', trim($page_url, '/'));
	$praction = isset($url_path[1]) ? $url_path[1] : '';
	$prcat = isset($url_path[2]) ? $url_path[2] : '';
	$prsec = isset($url_path[3]) ? $url_path[3] : '';

	//set the path to the off site catalog
	$catalogDomain = $rental_catalog_global_url;
	$catalogURL = $catalogDomain  . 'catalog';

	//potential paths from catalog
	$catalogRentalsPath = 'scategory';
	$catalogRentalPath = 'category';
	$catalogRentalProductPath = 'product';
	$catalogRentalEquipmentRentalsPath = 'equipment-rentals';
	$catalogRentalEventRentalsPath = 'event-rentals';
	$catalogRentalPartyRentalsPath = 'party-rentals';
	$catalogRentalNewEquipmentSalesPath = 'new-equipment-sales';
	$catalogRentalUsedEquipmentSalesPath = 'used-equipment-sales';
	$catalogRentalCategoryUsedSalesPath = 'category-used-sales';
	$catalogRentalProductUsedSalesPath = 'product-used-sales';


	if ($praction == $catalogRentalsPath) {
		$currentURL = $catalogDomain . $praction . '/' . $prcat . '/' . $prsec;
	} elseif ($praction == $catalogRentalPath) {
		$currentURL = $catalogDomain. $praction . '/' . $prcat . '/' . $prsec;
	} elseif ($praction == $catalogRentalProductPath) {
		$currentURL = $catalogDomain. $praction . '/' . $prcat . '/' . $prsec;
	} elseif ($praction == $catalogRentalEquipmentRentalsPath) {
		$currentURL = $catalogDomain. $catalogRentalEquipmentRentalsPath;
	} elseif ($praction == $catalogRentalPartyRentalsPath) {
		$currentURL = $catalogDomain. $catalogRentalPartyRentalsPath;
	} elseif ($praction == $catalogRentalEventRentalsPath) {
		$currentURL = $catalogDomain. $catalogRentalEventRentalsPath;
	} elseif ($praction == $catalogRentalNewEquipmentSalesPath) {
		$currentURL = $catalogDomain. $catalogRentalNewEquipmentSalesPath;
	} elseif ($praction == $catalogRentalUsedEquipmentSalesPath) {
		$currentURL = $catalogDomain. $catalogRentalUsedEquipmentSalesPath;
	} elseif ($praction == $catalogRentalCategoryUsedSalesPath) {
		$currentURL = $catalogDomain. $catalogRentalCategoryUsedSalesPath . '/' . $prcat . '/' . $prsec;
	} elseif ($praction == $catalogRentalProductUsedSalesPath) {
		$currentURL = $catalogDomain. $catalogRentalProductUsedSalesPath . '/' . $prcat . '/' . $prsec;
	} elseif ($prcat == '' ) {
		$currentURL = $catalogURL;
	} else {
		$currentURL = $catalogDomain;
	}

	//set cookie first so session is maintained
	$current_cookie = $_SESSION['clientcart'];

	//are we getting the response back we are expecting?
	if ($current_cookie == 'die') {
		$doc = 'There was an issue setting the session for the catalog, please contact the administrator.';
		return array('doc' => $doc, 'desc' => '', 'keywords' => '', 'titletag' => '');
	}
	$URL_arg = '';
	$catalogresponse = wp_remote_get( $currentURL, array(
	  	'method'		=> 'GET',
	  	'timeout'		=> 45,
	  	'redirection'	=> 5,
	  	'httpversion'	=> '1.0',
	  	'blocking'		=> true,
	  	'headers'		=> array(),
	  	'body'			=> $URL_arg,
	  	'cookies'		=> $current_cookie
	  	)
	);

	if ( is_wp_error( $catalogresponse ) ) {
		$doc = $catalogresponse->get_error_message();
		return array('doc' => $doc, 'desc' => '', 'keywords' => '', 'titletag' => '');
	} else {
		$responsebody = wp_remote_retrieve_body($catalogresponse);
		$html = str_get_html($responsebody);

		// get top wrapper div element
		$doc = $html->find('div', 0);

		// find all images and add original domain
		foreach ($doc->find('img[src]') as $a) {
			$src = $a->src;
			$a->src = $catalogDomain . $src;
		}

		//find url for review cart and checkout
		$query_cart = $wpdb->get_results( "SELECT post_name FROM {$wpdb->posts} where post_content like '%[pr_reviewcart]%' and post_type = 'page'");
		$reviewcartURL = $ourDomain . $query_cart[0]->post_name . '/';
		$query_checkout = $wpdb->get_results( "SELECT post_name FROM {$wpdb->posts} where post_content like '%[pr_checkout]%' and post_type = 'page'");
		$checkoutURL = $ourDomain . $query_checkout[0]->post_name . '/';

		//set all hrefs
		foreach ($doc->find('a[href]') as $a) {
			$href = $a->href;
			//lightbox href
			if (strpos($href, 'itemimages') !== false) {
				$a->href = $catalogDomain . $href;
			//view cart link
			} else if (strpos($href, 'revieworder') !== false) {
				$a->href = $reviewcartURL;
			//check out link
			} else if (strpos($href, 'checkout') !== false) {
				$a->href = $checkoutURL;
			//every other href
			} else if (strpos($href, $catalogRentalsPath) !== false) {
				$a->href = $ourURL . str_replace('catalog', $catalogRentalsPath, $href);
			} elseif (strpos($href, $catalogRentalPath) !== false) {
				$a->href = $ourURL . str_replace('catalog', $catalogRentalPath, $href);
			} elseif (strpos($href, $catalogRentalProductPath) !== false) {
				$a->href = $ourURL . str_replace('catalog', $catalogRentalProductPath, $href);
			} elseif (strpos($href, $catalogRentalEquipmentRentalsPath) !== false) {
				$a->href = $ourURLCatalog . $catalogRentalEquipmentRentalsPath;
			} elseif (strpos($href, $catalogRentalEventRentalsPath) !== false) {
				$a->href = $ourURLCatalog . $catalogRentalEventRentalsPath;
			} elseif (strpos($href, $catalogRentalPartyRentalsPath) !== false) {
				$a->href = $ourURLCatalog . $catalogRentalPartyRentalsPath;
			} elseif (strpos($href, $catalogRentalNewEquipmentSalesPath) !== false) {
				$a->href = $ourURLCatalog . $catalogRentalNewEquipmentSalesPath;
			} elseif (strpos($href, $catalogRentalUsedEquipmentSalesPath) !== false) {
				$a->href = $ourURLCatalog . $catalogRentalUsedEquipmentSalesPath;
			} else {
				if (strpos($href, 'https:') == true) {
					echo '??true??';
					$a->href = $ourURL . str_replace('catalog', 'undefined', $href);
				}
			}
		}

		//set header information
		$titleTag = $html->find('title', 0);
		$DescMetaTag = $html->find('meta[name=description]', 0);
		$DescMetaKeywords = $html->find('meta[name=keywords]', 0);

		//if the form exists then modify it
        $addtocart_form = $html->find('.poritem-cart form#form1', 0);
		//var_dump($addtocart_form);
		if (isset($addtocart_form)) {
			//change the action
			$html->find('#form1', 0)->action = esc_url(admin_url('admin-ajax.php'));

			//add to cart additional hidden values
            $html->find('.poritem-cart form#form1', 0)->innertext .= '<input type="hidden" name="action" value="addtocart_action"><input type="hidden" name="urltopull" value="reviewcart">';
		}

		return array('doc' => $doc, 'desc' => $DescMetaTag, 'keywords' => $DescMetaKeywords, 'titletag' => $titleTag);
		$html->clear();
		unset($html);
	}
}


/**
 * Set query parameters for rewrite rules
 */
add_filter( 'query_vars', 'wpa_query_vars' );
function wpa_query_vars( $query_vars ) {
	$query_vars[] = 'prcat';
	$query_vars[] = 'praction';
	$query_vars[] = 'prsec';
	$query_vars[] = 'postname';
  return $query_vars;
}

/**
 * On init set the htaccess rewrite rules
 */
add_action( 'init', 'wpa_pr_rule' );
function wpa_pr_rule() {
	global $wpdb;
	//find url catalog
	$query_catalog = $wpdb->get_results( "SELECT post_name FROM {$wpdb->posts} where post_content like '%[pr_catalog]%' and post_type = 'page'");
	if (!empty($query_catalog[0]->post_name)) {
		//set the rewrite rule
//		add_rewrite_rule('^' . $query_catalog[0]->post_name . '\/party.*$', 'index.php?pagename=' . $query_catalog[0]->post_name, 'top');
		add_rewrite_rule('^' . $query_catalog[0]->post_name . '\/.*$', 'index.php?pagename=' . $query_catalog[0]->post_name, 'top');
	}
	//var_dump($query_catalog[0]->post_name);
}

/**
 * Shortcode for showing the catalog
 */
add_shortcode('pr_catalog', 'showCatalog');
function showCatalog() {
	global $post;
	//set cookie first so session is maintained
	set_cookie_session();

	//only show if its a page post type
	if (is_page() && $post->post_parent && get_option('rental_url_var')) {
		return 'We don\'t support nested URL\'s at this time. Please make this a top level URL.';
	} else if (is_page() && get_option('rental_url_var')) {
		$catalog_info = fetch_catalog();
		return $catalog_info['doc'];
	} else if (is_page() && empty(get_option('rental_url_var'))) {
		return 'Catalog plugin misconfigured. Please contact website administrator to report this error.';
	} else {
		return 'The shortcode must be added to a page, not a post. Please contact admin@rentalhosting.com for additional assistance.';
	}
}

/**
 * Shortcode for review cart
 */
add_shortcode('pr_reviewcart', 'reviewCart');
function reviewCart() {
	global $post;

	//only show if its a page post type
	if (is_page() && $post->post_parent) {
		return 'We don\'t support nested URL\'s at this time. Please make this a top level URL.';
	} else if (is_page() && get_option('rental_url_var')) {
		$cart_info = fetch_cart();
		return $cart_info['doc'];
	} else if (is_page() && empty(get_option('rental_url_var'))) {
		return 'Catalog plugin misconfigured. Please contact website administrator to report this error.';
	} else {
		return 'The shortcode must be added to a page, not a post. Please contact admin@rentalhosting.com for additional assistance.';
	}
}

/**
 * Shortcode for checkout
 */
add_shortcode('pr_checkout', 'checkOut');
function checkOut() {
	global $post;

	//only show if its a page post type
	if (is_page() && $post->post_parent) {
		return 'We don\'t support nested URL\'s at this time. Please make this a top level URL.';
	} else if (is_page() && get_option('rental_url_var')) {
		$checkout_info = fetch_checkout();
		return $checkout_info['doc'];
	} else if (is_page() && empty(get_option('rental_url_var'))) {
		return 'Catalog plugin misconfigured. Please contact website administrator to report this error.';
	} else {
		return 'The shortcode must be added to a page, not a post. Please contact admin@rentalhosting.com for additional assistance.';
	}
}

/**
 * Add in the meta tags
 */
function add_meta_tags() {
	global $previous_URL, $previous_catalog_info;

	if ($previous_URL == $_SERVER['REQUEST_URI']) {
		$catalog_info = $previous_catalog_info;
	} else {
		$catalog_info = fetch_catalog();
		$previous_URL = $_SERVER['REQUEST_URI'];
		$previous_catalog_info = $catalog_info;
	}
	echo $catalog_info['desc'] . "\n";
	echo $catalog_info['keywords'] . "\n";
}

/**
 * Modify the title tag
 */
function add_new_title( $title ) {
	global $previous_URL, $previous_catalog_info;

	if ($previous_URL == $_SERVER['REQUEST_URI']) {
		$catalog_info = $previous_catalog_info;
	} else {
		$catalog_info = fetch_catalog();
		$previous_URL = $_SERVER['REQUEST_URI'];
		$previous_catalog_info = $catalog_info;
	}
	$some_custom_title_content = strip_tags($catalog_info['titletag']);
	// Now append it to the default
	//$custom_title = $title . $some_custom_title_content;
	// Then return the result
  return $some_custom_title_content;
}

session_write_close();

?>

<?php
/**
 * The base configuration for WordPress
 *
 * The wp-config.php creation script uses this file during the installation.
 * You don't have to use the website, you can copy this file to "wp-config.php"
 * and fill in the values.
 *
 * This file contains the following configurations:
 *
 * * Database settings
 * * Secret keys
 * * Database table prefix
 * * ABSPATH
 *
 * @link https://developer.wordpress.org/advanced-administration/wordpress/wp-config/
 *
 * @package WordPress
 */

// ** Database settings - You can get this info from your web host ** //
/** The name of the database for WordPress */
define( 'DB_NAME', 'taapr-2026' );

/** Database username */
define( 'DB_USER', 'root' );

/** Database password */
define( 'DB_PASSWORD', 'root' );

/** Database hostname */
define( 'DB_HOST', 'localhost' );

/** Database charset to use in creating database tables. */
define( 'DB_CHARSET', 'utf8mb4' );

/** The database collate type. Don't change this if in doubt. */
define( 'DB_COLLATE', '' );

/**#@+
 * Authentication unique keys and salts.
 *
 * Change these to different unique phrases! You can generate these using
 * the {@link https://api.wordpress.org/secret-key/1.1/salt/ WordPress.org secret-key service}.
 *
 * You can change these at any point in time to invalidate all existing cookies.
 * This will force all users to have to log in again.
 *
 * @since 2.6.0
 */
define( 'AUTH_KEY',         'M|u_~GO+g&d{vI.YgKLRb=26{K90Rea!3oh0NGt|mFLAeb6L740RA8YD:0m=5fT?' );
define( 'SECURE_AUTH_KEY',  'W[}ycLu4Lm[XK=G(TNG D}OL~&Ek$gGufTbtbo2nRl)hRYZ=Tt#xw.#Ki0x8[vLd' );
define( 'LOGGED_IN_KEY',    'V@;EhbYHT?gBW2P9rj+RKU@:fU}13Q(,V*|_*+<xua*Vp4_^XFVx3e6PLtDz~#NC' );
define( 'NONCE_KEY',        '|8W(sMlMM}]46*a.rY19yz1[m]{&/=;q<<CA({FT(hf1_z.fh{G+<q!_M_I^@&]7' );
define( 'AUTH_SALT',        'z(%vF85#0]y8$N-yLD}+f{hbpX%:6c/0;%zzELLGkw*^UOm7zl3Q0YysfZP@@#J(' );
define( 'SECURE_AUTH_SALT', '!lnv~RxM_j)aYta{)E?b[iWWr3Ar%RQ}&L90FGjVO@s!O:>:=zIRtj>K)<pxF^hR' );
define( 'LOGGED_IN_SALT',   'dWW#)#B=i qlV(wR{,iH:bbC/WDQ*ohk:/&]b QGRA=.t4;87 hkl[5sUsr1nk0P' );
define( 'NONCE_SALT',       'f8+]fgsA::Pe55{&Q{d2`ie+.CmE@B:2 D<`e~Z/HKYRB4>r7:XHbSsbZ fl#!D2' );

/**#@-*/

/**
 * WordPress database table prefix.
 *
 * You can have multiple installations in one database if you give each
 * a unique prefix. Only numbers, letters, and underscores please!
 *
 * At the installation time, database tables are created with the specified prefix.
 * Changing this value after WordPress is installed will make your site think
 * it has not been installed.
 *
 * @link https://developer.wordpress.org/advanced-administration/wordpress/wp-config/#table-prefix
 */
$table_prefix = 'wp_';

/**
 * For developers: WordPress debugging mode.
 *
 * Change this to true to enable the display of notices during development.
 * It is strongly recommended that plugin and theme developers use WP_DEBUG
 * in their development environments.
 *
 * For information on other constants that can be used for debugging,
 * visit the documentation.
 *
 * @link https://developer.wordpress.org/advanced-administration/debug/debug-wordpress/
 */
define( 'WP_DEBUG', false );

/* Add any custom values between this line and the "stop editing" line. */



/* That's all, stop editing! Happy publishing. */

/** Absolute path to the WordPress directory. */
if ( ! defined( 'ABSPATH' ) ) {
	define( 'ABSPATH', __DIR__ . '/' );
}

/** Sets up WordPress vars and included files. */
require_once ABSPATH . 'wp-settings.php';

<?php
/**
 * Plugin Name:       Polite Pop
 * Plugin URI:        https://politepop.com/
 * Description:       Treat your website like your home and ask your readers to subscribe only after real reading and a pause.
 * Version:           2.0.0
 * Requires at least: 6.0
 * Requires PHP:      7.4
 * Author:            David Miranda
 * Author URI:        https://politepop.com/
 * License:           MIT
 * License URI:       https://opensource.org/licenses/MIT
 * Text Domain:       polite-pop
 */

defined( 'ABSPATH' ) || exit;

define( 'POLITE_POP_VERSION', '2.0.0' );
define( 'POLITE_POP_FILE', __FILE__ );

require_once __DIR__ . '/includes/config.php';
require_once __DIR__ . '/includes/front.php';

if ( is_admin() ) {
	require_once __DIR__ . '/includes/admin.php';
}

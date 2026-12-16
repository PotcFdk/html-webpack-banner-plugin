
'use strict';

var { describe, it, afterEach } = require('node:test');
var path = require('path');
var fs = require('fs');
var rimraf = require('rimraf');
var assert = require('assert');
var webpack = require('webpack');
var HtmlWebpackPlugin = require('html-webpack-plugin');
var HtmlWebpackBannerPlugin = require('../');

function inDir(pathname) {
	return path.resolve(__dirname, pathname);
}

function build(options) {
	return new Promise(function (resolve, reject) {
		webpack(config(options), function (err) {
			if (err) {
				reject(err);
				return;
			}
			resolve(fs.readFileSync(inDir('dist/index.html'), 'utf-8'));
		});
	});
}

function config(options) {
	return {
		entry: inDir('entry.js'),
		output: {
			path: inDir('dist'),
		},
		optimization: {
			minimizeOptions: {
				html: false, // handled by `HtmlWebpackPlugin`
			},
		},
		plugins: [
			new HtmlWebpackPlugin({
				minify: {
					removeComments: false,
					removeRedundantAttributes: true,
					removeScriptTypeAttributes: true,
					removeStyleLinkTypeAttributes: true,
					useShortDoctype: true,
				},
			}),
			new HtmlWebpackBannerPlugin(options),
		],
	};
}

describe('html-webpack-banner-plugin', function () {
	afterEach(function () {
		rimraf.sync(inDir('dist'));
	});

	it('banner', async function () {
		var banner = 'it works';
		var html = await build({
			banner: banner,
		});
		var regExp = new RegExp('^<!doctype html><\!--' + banner + '-->');
		assert(regExp.test(html));
	});

	it('raw: false', async function () {
		var banner = '<!-- it works -->';
		var html = await build({
			banner: banner,
			raw: true,
		});
		var regExp = new RegExp('^<!doctype html>' + banner);
		assert(regExp.test(html));
	});
});

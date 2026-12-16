import { describe, it, afterEach } from 'node:test';
import path from 'node:path';
import { rimrafSync } from 'rimraf';
import assert from 'node:assert';
import webpack from 'webpack';
import HtmlWebpackPlugin from 'html-webpack-plugin';
import HtmlWebpackBannerPlugin from '../index.js';
import { readFileSync } from 'node:fs';

function inDir(pathname) {
	return path.resolve(import.meta.dirname, pathname);
}

function build(options) {
	return new Promise(function (resolve, reject) {
		webpack(config(options), function (err) {
			if (err) {
				reject(err);
				return;
			}
			resolve(readFileSync(inDir('dist/index.html'), 'utf-8'));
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
		rimrafSync(inDir('dist'));
	});

	it('banner', async function () {
		const banner = 'it works';
		const html = await build({
			banner: banner,
		});
		const regExp = new RegExp('^<!doctype html><\!--' + banner + '-->');
		assert(regExp.test(html));
	});

	it('raw: false', async function () {
		const banner = '<!-- it works -->';
		const html = await build({
			banner: banner,
			raw: true,
		});
		const regExp = new RegExp('^<!doctype html>' + banner);
		assert(regExp.test(html));
	});
});

/*global QUnit*/

sap.ui.define([
	"dataform/controller/data.controller"
], function (Controller) {
	"use strict";

	QUnit.module("data Controller");

	QUnit.test("I should test the data controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});

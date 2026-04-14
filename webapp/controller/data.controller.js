sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast",
    "sap/m/MessageBox"
], function (Controller, MessageToast, MessageBox) {
    "use strict";

    return Controller.extend("dataform.controller.data", {

        onInit: function () {

            var oData = {
                data: [],
                categoryData: [],
                supplierData: []
            };

            var oModel = new sap.ui.model.json.JSONModel(oData);
            this.getView().setModel(oModel);

            this.byId("datePicker").setDateValue(new Date());
        },

        
        onSelectionChange: function (oEvent) {
            var sKey = oEvent.getSource().getSelectedKey();

            this.byId("productForm").setVisible(false);
            this.byId("categoryForm").setVisible(false);
            this.byId("supplierForm").setVisible(false);

            this.byId("dataTable").setVisible(false);
            this.byId("categoryTable").setVisible(false);
            this.byId("supplierTable").setVisible(false);

            if (sKey === "product") {
                this.byId("productForm").setVisible(true);
                this.byId("dataTable").setVisible(true);
            }

            if (sKey === "category") {
                this.byId("categoryForm").setVisible(true);
                this.byId("categoryTable").setVisible(true);
            }

            if (sKey === "supplier") {
                this.byId("supplierForm").setVisible(true);
                this.byId("supplierTable").setVisible(true);
            }

        },
        onAdd: function (oEvent) {

            var oView = this.getView();
            var oModel = oView.getModel();
            var aData = oModel.getProperty("/data");
            var oSelect = this.byId("Select");
            var sKey = oSelect.getSelectedKey();

            if (sKey === "product") {

                var sID = oView.byId("ID1").getValue();

                if (!sID) {
                    MessageBox.error(
                    this.getView().getModel("i18n").getResourceBundle().getText("idRequired"))
                    return;
                }

                var bExists = aData.some(function (item) {
                    return item.ID === sID;
                });

                if (bExists) {
                    sap.m.MessageBox.error(
                    this.getView().getModel("i18n").getResourceBundle().getText("uniqueID"))
                    return;
                }

                var oEntry = {
                    ID: oView.byId("ID1").getValue(),
                    Description: oView.byId("Description2").getValue(),
                    Name: oView.byId("Name1").getValue(),
                    Price: oView.byId("Price1").getValue(),
                    Rating: oView.byId("Rating1").getValue(),
                    ReleaseDate: oView.byId("datePicker").getDateValue(),
                };

                aData.push(oEntry);

                oModel.setProperty("/data", aData);

                oView.byId("ID1").setValue("");
                oView.byId("Description2").setValue("");
                oView.byId("Name1").setValue("");
                oView.byId("Price1").setValue("");
                oView.byId("Rating1").setValue("");

            };

            if (sKey === "category") {

                var aCategory = oModel.getProperty("/categoryData");

                var oEntry = {
                    ID: oView.byId("ID3").getValue(),
                    Name: oView.byId("CategoryName").getValue()
                };

                aCategory.push(oEntry);

                oModel.setProperty("/categoryData", aCategory);

                oView.byId("ID3").setValue("");
                oView.byId("CategoryName").setValue("");
            }
            if (sKey === "supplier") {

                var aSupplier = oModel.getProperty("/supplierData");

                var oEntry = {
                    ID: oView.byId("ID2").getValue(),
                    Address: oView.byId("Address").getValue()
                };

                aSupplier.push(oEntry);

                oModel.setProperty("/supplierData", aSupplier);

                oView.byId("ID2").setValue("");
                oView.byId("Address").setValue("");
            }

        },



        Save: function () {

            var oView = this.getView();
            var oModel = oView.getModel();
            var aData = oModel.getProperty("/data");

            var oODataModel = this.getOwnerComponent().getModel();

            if (!aData || aData.length === 0) {
                MessageToast.show(
                this.getView().getModel("i18n").getResourceBundle().getText("noData"))
                return;
            }

            var that = this;
            var iCount = 0;

            aData.forEach(function (oItem) {

                var payload = {
                    ID: parseInt(oItem.ID),
                    Name: oItem.Name,
                    Description: oItem.Description,
                    Price: oItem.Price,
                    Rating: parseInt(oItem.Rating),
                    ReleaseDate: that._formatDate(oItem.ReleaseDate)
                };

                oODataModel.create("/Products", payload, {

                    success: function (oData) {

                        iCount++;

                        var sID = payload.ID;
                        var sName = payload.Name;

                        if (iCount === aData.length) {

                            MessageToast.show(
                              that.getView().getModel("i18n").getResourceBundle().getText("createdSuccess", [sID , sName]))
                            oModel.setProperty("/data", []);

                        }
                    },

                    error: function (oError) {

                        var sMessage = "Unknown error";

                        if (oError.responseText) {
                            var oResponse = JSON.parse(oError.responseText);
                            sMessage = oResponse.error.message.value;
                        }

                        MessageBox.error(sMessage);
                    }
                });

            });

        },

        onDeleteRow: function (oEvent) {

            var oModel = this.getView().getModel();
            var aData = oModel.getProperty("/data");

            var oItem = oEvent.getSource().getParent();
            var iIndex = oItem.getBindingContext().getPath();

            var that = this;

            MessageBox.confirm(
                "Sure you want to delete",
                {
                    title: "Delete Confirm",
                    actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],

                    onClose: function (oAction) {

                        if (oAction === MessageBox.Action.OK) {

                            aData.splice(iIndex, 1);
                            oModel.setProperty("/data", aData);

                            
                            MessageToast.show(
                                that.getView().getModel("i18n").getResourceBundle().getText("itemDeleted"))

                        }
                    }
                }
            );
        },

        onDeleteCategory: function (oEvent) {

            var oModel = this.getView().getModel();
            var aData = oModel.getProperty("/categoryData");

            var oItem = oEvent.getSource().getParent();
            var iIndex = oItem.getBindingContext().getPath();

            var that = this;
            MessageBox.confirm(
                "sure you want to delete",
                {
                    title: "Delete Confirm",
                    actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],

                    onClose: function (oAction) {

                        if (oAction === MessageBox.Action.OK) {

                            aData.splice(iIndex, 1);
                            oModel.setProperty("/categoryData", aData);
                            
                        }
                    }
                }
            );
        },

        onDeleteSupplier: function (oEvent) {

            var oModel = this.getView().getModel();
            var aData = oModel.getProperty("/supplierData");

            var oItem = oEvent.getSource().getParent();
            var iIndex = oItem.getBindingContext().getPath();

            var that = this;
            MessageBox.confirm(
                "sure you want to delete",
                {
                    title: "Delete Confirm",
                    actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],

                    onClose: function (oAction) {

                        if (oAction === MessageBox.Action.OK) {

                            aData.splice(iIndex, 1);
                            oModel.setProperty("/supplierData", aData);

                            
                        }
                    }
                }
            );
        },


        formatDate: function (oDate) {
            if (!oDate) return "";
            return new Date(oDate).toLocaleDateString();
        },

        _formatDate: function (oDate) {
            if (!oDate) return null;
            return "/Date(" + oDate.getTime() + ")/";
        }

    });
});

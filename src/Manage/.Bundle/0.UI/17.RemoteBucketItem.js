/**
 * Remote bucket card showing name, description, access type and inline delete action
 * @class
 * @extends Colibri.UI.FlexBox
 * @memberof App.Modules.Manage.UI
 */
App.Modules.Manage.UI.RemoteBucketItem = class extends Colibri.UI.FlexBox {
    
    /**
     * @constructor
     * @param {string} name name of component
     * @param {Element|Colibri.UI.component} container container of component
     */
    constructor(name, container) {
        super(name, container, Colibri.UI.Templates['App.Modules.Manage.UI.RemoteBucketItem']);
        this.AddClass('app-modules-manage-ui-remotebucketitem');

        this._title = this.Children('info/title');
        this._access = this.Children('info/access');
        this._desc = this.Children('info/desc');
        this._delete = this.Children('actions/delete');

        this._delete.AddHandler('Clicked', this.__deleteClicked, false, this);
    }

    /**
     * Register events
     * @protected
     */
    _registerEvents() {
        super._registerEvents();
        this.RegisterEvent('BucketDeleteClicked', true, 'When the delete button of the bucket card is clicked');
    }

    /**
     * Bucket data: name, token, desc and access settings
     * @type {Object}
     */
    get value() {
        return this._value;
    }
    /**
     * Bucket data: name, token, desc and access settings
     * @type {Object}
     */
    set value(value) {
        this._value = this._convertProperty('Object', value);
        this._showValue();
    }
    /**
     * @ignore
     * @private
     */
    _showValue() {
        const bucket = this._value || {};
        const accessType = bucket.access?.type || 'private';
        const accessTitles = {
            public: '#{manage-ui-remotebucketitem-access-public}',
            private: '#{manage-ui-remotebucketitem-access-private}'
        };

        this._title.value = bucket.name || '';
        this._title.toolTip = bucket.name || '';
        this._desc.value = bucket.desc || '';
        this._desc.shown = !!bucket.desc;
        this._access.value = accessTitles[accessType] ?? accessType;
        this._access.shown = !!accessType;
        this._access.RemoveClass('-public');
        this._access.RemoveClass('-private');
        if(accessType) {
            this._access.AddClass('-' + accessType);
        }
    }

    /**
     * @ignore
     * @private
     * @param {Colibri.Events.Event} event event object
     * @param {*} args event arguments
     */
    __deleteClicked(event, args) {
        args?.domEvent?.stopPropagation();
        this.Dispatch('BucketDeleteClicked', { bucket: this._value });
    }

}

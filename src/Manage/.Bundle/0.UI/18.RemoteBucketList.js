/**
 * List of remote file server buckets rendered as selectable cards
 * @class
 * @extends Colibri.UI.List
 * @memberof App.Modules.Manage.UI
 */
App.Modules.Manage.UI.RemoteBucketList = class extends Colibri.UI.List {
    
    /**
     * @constructor
     * @param {string} name name of component
     * @param {Element|Colibri.UI.component} container container of component
     */
    constructor(name, container) {
        super(name, container, Colibri.UI.Templates['App.Modules.Manage.UI.RemoteBucketList']);
        this.AddClass('app-modules-manage-ui-remotebucketlist');
    }

    /**
     * Render bounded to component data
     * @protected
     * @ignore
     * @param {*} data
     * @param {String} path
     */
    __renderBoundedValues(data, path) {
        const group = this.Children('items');
        if(!group) {
            return;
        }
        if(Object.isObject(data)) {
            data = Object.values(data);
        }
        const buckets = Array.isArray(data) ? [...data] : [];
        buckets.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
        group.value = buckets;

        const selected = this.selected;
        if(selected && !buckets.find(b => b.token === selected.value?.token)) {
            this.ClearSelection(true);
        }
    }

}

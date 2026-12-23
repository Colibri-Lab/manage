/**
 * Remote file manager component
 * @class
 * @memberof App.Modules.Manage.UI
 * @extends Colibri.UI.Component
 */
App.Modules.Manage.UI.RemoteFileManager = class extends Colibri.UI.Component {

    /**
     * Constructor
     * @constructor
     * @param {string} name component name
     * @param {Colibri.UI.IContainer} container component container
     */
    constructor(name, container) {
        super(name, container, Colibri.UI.Templates['App.Modules.Manage.UI.RemoteFileManager']);

        this.AddClass('app-remote-files-admin-page-component');

        this._drop = new Colibri.UI.FileDropManager(this.container);

        this._buckets = this.Children('split/buckets-pane/buckets');
        this._files = this.Children('split/data-pane/files');
        this._searchInput = this.Children('split/data-pane/search-pane/search-input');

        this._uploadFiles = this.Children('split/data-pane/buttons-pane/upload-file');
        this._deleteFile = this.Children('split/data-pane/buttons-pane/delete-file');

        this._addBucket = this.Children('split/buckets-pane/buckets-buttons/add-bucket');

        this._buckets.AddHandler('BucketDeleteClicked', this.__bucketDeleteClicked, false, this);
        this._addBucket.AddHandler('Clicked', this.__addBucketClicked, false, this);

        this._buckets.AddHandler('SelectionChanged', this.__bucketsSelectionChanged, false, this);

        this._files.AddHandler('ScrolledToBottom', this.__dataScrolledToBottom, false, this);
        this._files.AddHandler('SelectionChanged', this.__dataSelectionChanged, false, this);
        this._files.AddHandler('CheckChanged', this.__checkChangedOnData, false, this);
        this._files.AddHandler('ContextMenuIconClicked', this.__renderDataContextMenu, false, this);
        this._files.AddHandler('ContextMenuItemClicked', this.__clickOnDataContextMenu, false, this);        
        this._files.AddHandler('CellClicked', this.__filesCellClicked, false, this);

        this._deleteFile.AddHandler('Clicked', this.__deleteDataButtonClicked, false, this);
        this._uploadFiles.AddHandler('Changed', this.__addDataButtonClicked, false, this);

        this._searchInput.AddHandler(['Filled', 'Cleared'], this.__searchInputFilled, false, this);
        this._drop.AddHandler('FileDropped', this.__dropContainerFileDropped, false, this);

    }

    /** 
     * @ignore
     * @protected
     */
    _registerEvents() {
        this.RegisterEvent('SelectionChanged', false, 'Когда выбор файлов изменился');
    }
    
    /**
     * @ignore
     * @private
     * @param {String} bucket bucket name
     * @param {String} searchTerm search term
     * @param {Number} page page number
     */
    _loadDataPage(bucket, searchTerm, page) {
        this._filesCurrentPage = page;
        Manage.RemoteFiles(bucket, searchTerm, page, 20);
    }

    
    /**
     * @ignore
     * @private
     * @param {Colibri.Events.Event} event event object
     * @param {*} args event arguments
     */ 
    __searchInputFilled(event, args) {
        const selected = this._buckets.selected;
        if(!selected) {
            this._files.ClearAllRows(); 
            return;           
        }
        this._files.bucket = selected.value;
        this._loadDataPage(selected?.value, this._searchInput.value, 1);
    }

    /**
     * @ignore
     * @private
     * @param {Colibri.Events.Event} event event object
     * @param {*} args event arguments
     */  
    __bucketsSelectionChanged(event, args) {
        const selection = this._buckets.selected;
        
        this._searchInput.enabled = selection != null;
        this._files.enabled = selection != null;
        this._files.UnselectAllRows();
        this._files.UncheckAllRows();
        this._uploadFiles.enabled = selection != null;
        this._deleteFile.enabled = false;

        this.__searchInputFilled(event, args);
        
    }

    /**
     * @ignore
     * @private
     * @param {Colibri.Events.Event} event event object
     * @param {*} args event arguments
     */ 
    __dataScrolledToBottom(event, args) {
        const selected = this._buckets.selected;
        this._loadDataPage(selected?.value, this._searchInput.value, this._filesCurrentPage + 1);
    }

    /**
     * @ignore
     * @private
     * @param {Colibri.Events.Event} event event object
     * @param {*} args event arguments
     */  
    __dataSelectionChanged(event, args) {
        const checked = this._files.checked;
        const selected = this._files.selected;
        this._deleteFile.enabled = checked.length > 0 || !!selected;
        this.Dispatch('SelectionChanged', {});
    }

    /**
     * @ignore
     * @private
     * @param {Colibri.Events.Event} event event object
     * @param {*} args event arguments
     */ 
    __checkChangedOnData(event, args) { 
        const checked = this._files.checked;
        const selected = this._files.selected;
        this._deleteFile.enabled = checked.length > 0 || !!selected;
        this.Dispatch('SelectionChanged', {});
    }

    /**
     * @ignore
     * @private
     * @param {Colibri.Events.Event} event event object
     * @param {*} args event arguments
     */  
    __deleteDataButtonClicked(event, args) {
        const selection = this._buckets.selected;
        const bucket = selection?.value;
        if(!bucket) {
            return;
        }
        if(this._files.checked.length == 0) {
            App.Confirm.Show(
                '#{manage-remotefiles-messages-removefile}', 
                '#{manage-remotefiles-messages-removefile-message}', 
                '#{manage-remotefiles-messages-removefile-message-delete}'
            ).then(() => {
                Manage.DeleteFilesFromRemote(bucket, [this._files.selected.value.guid]);
            });
        }
        else {
            App.Confirm.Show(
                '#{manage-remotefiles-messages-removefiles}', 
                '#{manage-remotefiles-messages-removefiles-message}', 
                '#{manage-remotefiles-messages-removefiles-message-delete}'
            ).then(() => {
                let ids = [];
                this._files.checked.forEach((row) => {
                    ids.push(row.value.guid);
                });
                Manage.DeleteFilesFromRemote(bucket, ids);
            });
        }
    }

    /**
     * @ignore
     * @private
     * @param {Colibri.Events.Event} event event object
     * @param {*} args event arguments
     */ 
    __addDataButtonClicked(event, args) {

        const selected = this._buckets.selected;
        if(!selected) {
            return;
        }
        const bucket = selected.value;
        if(!bucket) {
            return ;
        }

        if(args.errors.length > 0) {
            for(const error of args.errors) {
                App.Notices.Add(new Colibri.UI.Notice(error.error));
            }
        }
        if(args.success.length > 0) {
            Manage.UploadFilesToRemote(bucket, args.success);
        }
            

    }

    /**
     * @ignore
     * @private
     * @param {Colibri.Events.Event} event event object
     * @param {*} args event arguments
     */ 
    __dropContainerFileDropped(event, args) {
        const selected = this._buckets.selected;
        if(!selected) {
            return;
        }
        const bucket = selected.value;
        if(!bucket) {
            return ;
        }

        if(args.errors.length > 0) {
            for(const error of args.errors) {
                App.Notices.Add(new Colibri.UI.Notice(error.error));
            }
        }
        if(args.success.length > 0) {
            Manage.UploadFilesToRemote(bucket, args.success);
        }

    }


    /**
     * @ignore
     * @private
     * @param {Colibri.Events.Event} event event object
     * @param {*} args event arguments
     */  
    __renderDataContextMenu(event, args) {
        let contextmenu = [];
        
        contextmenu.push({name: 'remove-file', title: '#{manage-contextmenu-deletefile}', icon: Colibri.UI.ContextMenuRemoveIcon});
        contextmenu.push({name: 'separator'});
        contextmenu.push({name: 'download-file', title: '#{manage-contextmenu-downloadfile}', icon: Colibri.UI.ContextMenuDownloadIcon});

        args.item.contextmenu = contextmenu;
        args.item.ShowContextMenu(args.isContextMenuEvent ? [Colibri.UI.ContextMenu.LB, Colibri.UI.ContextMenu.LT] : [Colibri.UI.ContextMenu.RB, Colibri.UI.ContextMenu.RT], '', args.isContextMenuEvent ? {left: args.domEvent.clientX, top: args.domEvent.clientY} : null);
        
    }

    /**
     * @ignore
     * @private
     * @param {Colibri.Events.Event} event event object
     * @param {*} args event arguments
     */ 
    __clickOnDataContextMenu(event, args) {

        const item = args?.item;
        const menuData = args.menuData;
        if(!menuData) {
            return false;
        }
        
        if(menuData.name == 'remove-file') {
            this._deleteFile.Dispatch('Clicked');
        }
        else if(menuData.name == 'download-file') {
            Manage.OpenFileByGuid(item.value.guid, item.value.bucket, item.value.ext);  
        }
    }

    /**
     * Opens an image or downloads a file when its preview cell is clicked
     * @private
     * @param {Colibri.Events.Event} event event object
     * @param {*} args event arguments
     */
    __filesCellClicked(event, args) {
        if(args?.field !== 'icon' || !args?.data?.guid) {
            return;
        }

        const file = args.data;
        const ext = (file.ext || String(file.name || '').pathinfo().ext || '').toLowerCase();
        const source = '/modules/manage/files/by-guid.stream?' + new URLSearchParams({bucket: file.bucket, guid: file.guid, type: ext}).toString();
        if(Colibri.Common.MimeType.isImage(ext)) {
            Manage.ShowImage(source, file.name);
        }
        else {
            let filename = String(file.name || file.guid);
            if(ext && !filename.toLowerCase().endsWith('.' + ext)) {
                filename += '.' + ext;
            }
            DownloadFileByPath(source, filename);
        }
    }

    /**
     * @ignore
     * @private
     * @param {Colibri.Events.Event} event event object
     * @param {*} args event arguments
     */
    __addBucketClicked(event, args) {
        App.Prompt.Show('#{manage-remotefiles-messages-createbucket}', {
            name: {
                type: 'varchar',
                component: 'Text',
                default: '',
                desc: '#{manage-remotefiles-messages-createbucket-desc}',
                params: {
                    validate: [{
                        message: '#{manage-remotefiles-messages-createbucket-validate1}',
                        method: '(field, validator) => !!field.value'
                    }]
                }
            }
        }, '#{manage-remotefiles-messages-createbucket-button}').then((data) => {
            Manage.CreateBucket(data.name);
        }).catch(e => console.log(e));
    }

    /**
     * @ignore
     * @private
     * @param {Colibri.Events.Event} event event object
     * @param {*} args event arguments
     */
    __bucketDeleteClicked(event, args) {
        const bucket = args?.bucket;
        if(!bucket) {
            return;
        }
        App.Confirm.Show(
            '#{manage-remotefiles-messages-deletebucket}', 
            '#{manage-remotefiles-messages-deletebucket-message}', 
            '#{manage-remotefiles-messages-deletebucket-delete}'
        ).then(() => {
            Manage.RemoveBucket(bucket);
        }).catch(() => {});
    }

    /**
     * Is component got multiple values
     * @type {boolean}
     */
    set multiple(value) {
        this._files.showCheckboxes = value === true || value === 'true';
    } 

    /**
     * Is component got multiple values
     * @type {boolean}
     */
    get multiple() {
        return this._files.showCheckboxes;
    }

    /**
     * Is component editable
     * @type {boolean}
     */
    set editable(value) {
        const buttonsPane = this.Children('split/files-pane/buttons-pane');
        buttonsPane.shown = value === true || value === 'true';
        if(!buttonsPane.shown) {
            this.AddClass('-readonly');
        }
        else {
            this.RemoveClass('-readonly');
        }
    } 

    /**
     * Is component editable
     * @type {boolean}
     */
    get editable() {
        const buttonsPane = this.Children('split/files-pane/buttons-pane');
        return buttonsPane.shown;
    }

    /**
     * Is component selected
     * @type {boolean}
     */
    get selected() {
        return this._files.selected;
    }

    /**
     * Is component checked
     * @type {boolean}
     */
    get checked() {
        return this._files.checked;
    }

    /**
     * Component files
     * @type {Array}
     */
    get files() {
        const files = [];
        if(this._files.selected) {
            files.push(this._files.selected.value);
        }
        for(const file of this._files.checked) {
            files.push(file.value);
        }
        return files;
    }

    /**
     * Clears the selected bucket
     * @public
     */
    ClearSelection() {
        this._buckets.ClearSelection(true);
        // this._files.UncheckAllRows();
        // this._files.UncheckAllRows();
    }

}
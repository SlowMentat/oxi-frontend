import React, { useState } from 'react';
import PropTypes from 'prop-types';
import FormStyles from '../../forms.scss';
import Styles from '../../root.scss';
//import {sendAsyncRequest/*, OxiAppConstants*/} from '../../App.js';
import axios from 'axios';
import { TransitionGroup, CSSTransition } from 'react-transition-group';

import {
	handleUnauthorizedRequest, 
	requestInterceptor, 
	loginConfig,
	cookies
} from '../../Components/Actions/indexActions.js';

import { OxiAppConstants } from '../../Util/OxiAppConstants.js';
import { denormalizeOutfit } from '../../Util/Schema.js';
import VisibleFieldDropdownList from '../../Components/Containers/VisibleFieldDropDownList.js';
import { DropDownOption } from '../../Components/Presentations/FieldDropDownList.js';
import FormLoginContainer from '../../Components/Containers/FormLoginContainer.js';
import { LinearProgress } from '../../Components/Presentations/FitseeUI/Progress/Progress.js';
import { 
	//InputTextField, 
	InputTextFieldAccount 
} from '../../Components/Presentations/CommonElements.js';


import {SvgIcon} from '../SvgAssets/SvgIcon.js';
import CreateAccountStyles from '../../createAccount.scss';

import { Route, Switch, Redirect } from 'react-router-dom';
import {logout} from '../../Components/Actions/indexActions.js';
//import {Button} from './Controls.js';

import CroppableImageForm from '../../Util/CroppableImageForm.js';
import ReactCrop, { makeAspectCrop } from 'react-image-crop';
import {ReactCropStyles} from '../../reactCrop.scss';
import { usePrevious, arrayBufferToDataURL, getImageURL } from '../../Util/Misc.js';
import Comments from '../../Components/Presentations/Comments.js';

import { 
	Dialog,
	DialogTitle, 
	DialogContent,
	DialogActions,
	DialogButton,
} from '@rmwc/dialog';
import '@rmwc/dialog/styles';

import '@rmwc/tabs/styles';
import { Tab, TabBar } from '@rmwc/tabs';
import { Theme } from '@rmwc/theme';
/*import { Button } from '@rmwc/button';
import '@rmwc/button/styles';*/

import { 
	Button, 
	IconButton,
} from '../../Components/Presentations/FitseeUI/Buttons/index.js'; 

import { 
	ItemTextField, 
	TextField,
} from '../../Components/Presentations/FitseeUI/InputsAndControls/TextField.js'

import { 
	MenuSurfaceAnchor,
	Menu, 
	MenuItem,
} from '../../Components/Presentations/FitseeUI/Menu.js';

import { SimpleListItem } from '@rmwc/list';
import '@rmwc/list/styles';

//import { MenuSurfaceAnchor, MenuSurface } from '@rmwc/menu';
import { Elevation } from '@rmwc/elevation';
import '@rmwc/elevation/styles';

import { Typography } from '@rmwc/typography';
import '@rmwc/typography/styles';

//import '@rmwc/button/styles'; 


//=========Form selection switch block//=========

const testComments = [
	"SUPAH.",
	"Just came here to say SWAG!",
	"like"
]

function FormDeck(props){
	const [isCommentsShown, setIsCommentsShown] = useState(false);
	const [keyboardShown, setKeyboardShown] = useState(false);

	const {
		iniOutfitPreview,
		closeModal,
		deselectAndPropogate,
	} = props;
	
	const {
		formType,
		content,
		//overlayModal,
		entitiesStateReducer,
		message,
		modals,
		modalIds,
	} = props;

	const isOutfitNew = () => {
		return(
			props.addedEntitiesReducer.contents.allIds.length === 1 &&
			typeof props.addedEntitiesReducer.contents.allIds[0] === 'number'
		);
	}

	//console.log('props.formType = ', formType);

	const [iniOP, setIniOP] = useState(() => iniOutfitPreview);
	var overlayForm = null;
	var forms = [];
	var skrimExitEnabled = true;

	//for(let id of modalIds){
		//switch(true){
		//	case overlayModal === OxiAppConstants.FormType.DISCARD_EDITS:
		//		overlayForm = (
		//			<DiscardForm 
		//				requestedNav={props.requestedNav}
		//				cancelAction={props.cancelAction}
		//				submitAction={props.confirmDiscardSubmitAction}
		//				outfits={props.outfits}
		//				contents={props.contents}
		//				items={props.items}
		//				clearUpdates={props.clearUpdates}
		//				clearInvalidations={props.clearInvalidations}
		//				match={props.match}
		//				history={props.history}
		//				isOverlay={true}
		//				customStyles={{
		//					'background-color':'unset'
		//				}}
		//				message="You are leaving edit mode.  Any changes made will be lost!"
		//			/>		
		//		);
		//		break;
	
		//	default:
		//		break;
		//}
	
		switch(true){
			case formType === OxiAppConstants.FormType.BLOCKING_PROGRESS :
				return(
					<BlockingWait
						cancelAction={props.cancelAction}
						progressStatus={props.progressStatus}
					/>
				);

			case formType === OxiAppConstants.FormType.LOGIN:
				console.log('login hit')
				return(
					<FormLoginContainer 
						// FomLogin has its own modal features (including scrim).  
						// This is reduntant since FormDeck is child of Dialog, so disabling it here.
						isModal={false}
						closeModal={props.closeModal}
					/>
				);
	
			/*case formType === OxiAppConstants.FormType.ADD_ITEM:
				return (
					<ItemForm 
						{
							...{
								...props,
								submitContext: "Add",
							}
						}			
					/>
				)*/
	
			case formType === OxiAppConstants.FormType.UPDATE_ITEM:
				return(
					<ItemForm 
						cancelAction={props.cancelAction} 
						submitAction={props.submitAction} 
						submitContext="Update"
	
						match={props.match}
						history={props.history}
	
						getSuggestion={props.getSuggestion}
						getApparelTypes={props.getApparelTypes}
	
						allApparelTypes={props.allApparelTypes}
					/>
				);
	
			case formType === OxiAppConstants.FormType.DISCARD_EDITS:
				return(
					<DiscardForm 
						requestedNav={props.requestedNav}
						cancelAction={props.cancelAction}
						//submitAction={props.confirmDiscardSubmitAction}
						submitAction={() => {
							props.confirmDiscardSubmitAction(props.requestedNav, props.isOverlay);
							props.clearUpdates();
							props.clearInvalidations();
							if(isOutfitNew()) props.closeModal(OxiAppConstants.FormType.OUTFIT_PREVIEW);
						}}
						outfits={props.outfits}
						contents={props.contents}
						items={props.items}
						clearUpdates={props.clearUpdates}
						clearInvalidations={props.clearInvalidations}
						match={props.match}
						history={props.history}
						isOverlay={false}
						message="You are leaving edit mode.  Any changes made will be lost!"
					/>
				);
	
			case formType === OxiAppConstants.FormType.IMAGE_SOURCE:
				skrimExitEnabled = false;
				return(
					<SourceSelectForm 
						submitAction={props.onImageSourceSelected}
						imageSourceCallback={props.imageSourceCallback}
						cancelAction={() => {

							if(isOutfitNew()){
								props.clearUpdates();
								props.clearInvalidations();
								props.confirmDiscardSubmitAction(props.requestedNav, props.isOverlay);
								props.closeModal(OxiAppConstants.FormType.OUTFIT_PREVIEW);						
							}
							else{
								props.closeModal(OxiAppConstants.FormType.IMAGE_SOURCE);			
							}
						}}
					/>
				);
	
			case formType === OxiAppConstants.FormType.DELETE_OUTFITS:
				return(
					<DiscardForm
						requestedNav={props.requestedNav}
						cancelAction={props.cancelAction}
						submitAction={
							() => props.confirmDeleteOutfits(entitiesStateReducer.outfits.multipleSelected)
						}
						outfits={props.outfits}
						contents={props.contents}
						items={props.items}
						clearUpdates={props.clearUpdates}
						clearInvalidations={props.clearInvalidations}
						match={props.match}
						history={props.history}
						isOverlay={false}
						message="You are about to delete the selected outfits."
						formType={props.formType}	
					/>
				);
	
			case formType === OxiAppConstants.FormType.PROFILE_PIC:
				return(
					<ProfilePicForm
						cancelAction={props.cancelAction} 
						submitAction={props.submitAction} 
						//profile={props.profile}
						owner={props.owner}
						getCoverPic={props.getCoverPic}
						addProfilePic={props.addProfilePic}
						cropProfilePic={props.cropProfilePic}
						//username={props.profile.username}}
						formType={props.formType}	

						onFolderSelect = {props.onFolderSelect}
						isImageSourceModalOpen = {props.isImageSourceModalOpen}
					/>
				);
	
			case (
				formType === OxiAppConstants.FormType.OUTFIT_PREVIEW || 
				formType === OxiAppConstants.FormType.ADD_ITEM ||
				formType !== OxiAppConstants.FormType.OUTFIT_PREVIEW
			):
				//console.log('formType = ', formType);
	
				const compoundOPStyles = modals[OxiAppConstants.FormType.OUTFIT_PREVIEW] ? 
					({
						opacity: 1,
					}) : 
					({
						opacity: 1,
					});
	
				const compoundAIStyles = 
					modals[OxiAppConstants.FormType.OUTFIT_PREVIEW] &&
					modals[OxiAppConstants.FormType.OUTFIT_PREVIEW].otherData &&
					modals[OxiAppConstants.FormType.OUTFIT_PREVIEW].otherData.newItemLocation ?  
					({
						opacity: 1,
						'z-index': 100,
						left:'0px',
					}) :
					({
						left:'-100vw', 
						'z-index': -1,
						opacity: 0,
					});
	
				return(
					<div 
						className={Styles.modal}
						style={ initialInnerHeight > 0 ? ({height: `${initialInnerHeight}px`}) : ({}) }
						onClick={ e => skrimExitEnabled ? null : e.stopPropagation() }
					>
						<div 
							className={FormStyles.outfitPreview_div}
							style={{ 
								...(keyboardShown && initialInnerHeight > 0 ? 
									({
										height: `100%`,
										'overflow-y':'scroll',
									}) : 
									({})),
								...(isCommentsShown ? ({transform: 'translateX(-85vw)'}) : ({})),
							}}
						>
							{ isDevice ? null : <Comments comments={testComments}/> }
							{ 
								iniOP ? 
									iniOP(
										compoundOPStyles, 
										() => {
											closeModal(formType);
											deselectAndPropogate(OxiAppConstants.EntityTypes.OUTFIT);
										},
										setIsCommentsShown,
										isCommentsShown,
									) : 
									null 
							}
							{
								/*isDevice*/false ? 
									<Comments comments={testComments}/> :
									<ItemForm
										{
											...{
												...props,
												compoundAIStyles: compoundAIStyles,
												submitContext: "Add",
												setKeyboardShown: val => setKeyboardShown(val),										
											}
										}	 
									/>
							}
						</div>
					</div>
				);
	
			case OxiAppConstants.FormType.CUSTOM:
				return (window.customForm);
	
			default:
				null;
		}
	//}

	//return (
	//	<React.Fragment>
	//		{form}
	//		{/*overlayForm*/}
	//	</React.Fragment>
	//);
}



/*export const InputTextField = ({context, type, name, onChange, toggleFocus, toggleBlur, textValue}) => {
	let backgroundColorStyle = context === 0 ? 
		({'background-color':'var(--retailer-dd-field-color)'}) : 
		({'background-color':'var(--user-dd-field-color)'});
	return(
		<div 
			className={FormStyles.nameField} 
			style={backgroundColorStyle}
		>
			<input 
				value={textValue} 
				type="text" 
				name={name} 
				placeholder={name} 
				onChange={onChange} 
				onFocus={toggleFocus} 
				onBlur={toggleBlur}
				style={backgroundColorStyle}
			/>
		</div>	
	)
}*/


const DropDownTypeContent = (props) => {
	console.log('dropDownType = ',props.type);
	return(
		<React.Fragment>
			<div style={{
				display: 'inline-block',
				width: '60px',
				height: '100%',
				'margin-left': '-25px',
			}}>
				<SvgIcon name={props.type}/>
			</div> 
			<div style={{
				display: 'inline-block',
				position: 'relative',
				height: '100%',
				width: 'calc(100% - 50px)',
				'margin-left': '10px'
			}}>
				<div style={{
					position: 'absolute',
					width: '100%',
					top: '12px',
				}}>
					{OxiAppConstants.ItemTypesByIconName[props.type].label}
				</div>
			</div>
		</React.Fragment>
	)
};

const DropDownItem = (props) => {
	return(
		<React.Fragment>
			<div className={FormStyles.ddItemPreviewPic_div}>
			</div>
			<div className={FormStyles.ddItemContent_div}>
				<div className={FormStyles.ddItemTitle_div}>
				</div>
				<div className={FormStyles.ddItemDescription_div}>
				</div>
			</div>
		</React.Fragment>
	);
}

class DropDownField extends React.Component{
	constructor(props){
		super(props);
		this.state = {
			isImplicitDown: false,
			isNewHover: false,
		}
		this._handleOnInputFocus = this._handleOnInputFocus.bind(this);
		this._handleOnInputBlur = this._handleOnInputBlur.bind(this);
	}

	_handleOnInputFocus(event){
		//set global
		this.props.setKeyboardShown(true);
		this.setState(prevState => ({
				isImplicitDown: true
			})
		);
		//Delete what any text existing in the text input
		this.props.dropdownSelected(event, '');
		this.props.hydrateTask();
	}

	_handleOnInputBlur(event){
		this.props.setKeyboardShown(false);
		this.setState(prevState => ({
				isImplicitDown: false,
			})
		);
	}


	render(){
		console.log('dropdownNames for ' + this.props.apparelType + ' = ', this.props.dropdownNames)
		let dropDownList = null;

		return(
			<div
				className={FormStyles.nameFieldContainer_div}
				style={
					isDevice && (this.state.isImplicitDown || this.props.isExplicitDown) ? 
						{
							'position': 'absolute',
   							'z-index': '1',
   							'margin-top': 'unset',
   							'margin-left': '5vw',
   							top:'0px',
						}:
						{

						}
				}
			>
				{/*<InputTextField */}
				<ItemTextField
					disabled={this.props.disabled}
					context={this.props.context}
					textValue={this.props.inputValue}
					fieldType={this.props.fieldType} 
					label={this.props.fieldType.toLowerCase()}
					onChange={(e) => {this.props.onInputChange(e)}} 
                    onClick={e => {
                        e.preventDefault(); 
                        this._handleOnInputFocus(e);
                        this.props.onExplicitDown(e);                        
                    }}
					toggleFocus={(e) => {
						e.preventDefault(); 
						this._handleOnInputFocus(e);
						this.props.onExplicitDown(e);
					}}
					toggleBlur={(e) => {
						e.preventDefault();
						this._handleOnInputBlur(e);
					}}
					style={{
						'margin-top':'10px', 
						width: '100%',//'calc(100% - 56px)',
					}}
				/>
				<div id='itemDropDownButton_div'>
					<IconButton
						disabled={this.props.disabled}
						icon={this.props.isExplicitDown || this.state.isImplicitDown ? 'expand_less' : 'expand_more'}
						onClick={e => {
							e.preventDefault();
							e.stopPropagation();
							this.props.isExplicitDown ? this.props.onExplicitUp(e) : this.props.onExplicitDown(e);
						}}
					/>
				</div>
				<div
					className={this.state.isImplicitDown || this.props.isExplicitDown ? FormStyles.dropDownContainer : FormStyles['dropDownContainer--hidden']}
					//style={(this.state.isImplicitDown && initialInnerHeight > 0) ? ({height: `calc(${initialInnerHeight}px/2 - 80px)`}) : ({})}
					style={((this.state.isImplicitDown || this.props.isExplicitDown) && initialInnerHeight > 0) ? {height: '65vh'} : {}}
				>
					{/*<div style={{
						'margin-left':'10px',
						'margin-right':'10px',
						'margin-top':'10px',
						'width':'70%',
						'text-align': 'left',
					}}>*/}
						{
							<VisibleFieldDropdownList 
								isExistingTag={this.props.isExistingTag}
								fieldType={this.props.fieldType} 
								context={this.props.context} 
								filteredApparelTypes={this.props.filteredApparelTypes}
								dropdownOptionSelected={this.props.dropdownOptionSelected}
								doesSearchExist={this.state.doesSearchExist}

								inputValue={this.props.inputValue}
								isImplicitDown={this.state.isImplicitDown}
							/>
						}
					{/*</div>
					<div
						style={{
							display: (!!this.props.inputValue && (this.state.isImplicitDown || this.props.isExplicitDown) && this.props.doesSearchExist ? "block" : "none")
						}}
					>
						<div
							style={{
								'margin-left': '10px',
    							'margin-right': '10px',
    							'margin-top': '10px',
    							'height': 'auto',
							}}
						>
							<DropDownOption
								onMouseOver={e => this.setState({isNewHover: true})}
								onMouseOut={e => this.setState({isNewHover: false})}
								otherProps={{
									...this.props,    				
									style: {
										'position': 'absolute',
    									'right': '20px',
    									'border': 'solid 2px var(--color-01-tint-02)',
    								},
									className: FormStyles.ddUdrNameContainerNew_div,
									name: this.props.inputValue,
									dropdownOptionSelected: e => this.props.dropdownOptionSelected(e, {name: this.props.inputValue}),
								}}
							>
								<Badge
									style={{
										'background-color': 'var(--color-05-tint-01)',
										'border': 'solid .2rem #f1f1f1',
										'height': 'calc(1.5rem + .4rem)',
									}}
									label="NEW"
									inset="-0.8rem"
									align="start"
									exited={!this.state.isNewHover}
								/>
							</DropDownOption>
						</div>
					</div>*/}
				</div>
			</div>
		);
	}
}

export class BlockingWait extends React.Component{
	constructor(props){
		super(props)
	}

	render(){
		return(
			<div
				style={{
    				'align-items': 'flex-end',
					'display': 'flex',
    				'height': '80px',
    				'padding': '10px',
				}}
			>
				<div
					style={{
						'position': 'absolute',
    					'top': '20px',
    					'font-size': '1.8rem',
    					'color': 'var(--color-01-tint-01)',
					}}
				>
					{this.props.msg}
				</div>
				<LinearProgress
					progressStatus={this.props.progressStatus}
				/>
			</div>
		);
	}
}

export class ProfilePicForm extends React.Component{
	constructor(props){
		super(props);

		const {
			crop,			
		} = props.owner ? props.owner.pictureDto : ({});


		this.imageDataTemplate = {
			cropping:true,
			src: null,
			srcFileRef: null,
			maxHeight: 600,
			maxWidth: 600 * OxiAppConstants.aspectRatio,

			maxHeight: 'unset',
			minYPercent: 0,
			minYPixel: 0,

			imageX: 0,
			imageY: 0,
			imageWidth: 0,
			imageHeight: 0,
			rotation: 0,
			crop: {
				unit: '%',
				x: 0,
				y: 0,
				width: 0,
				height: 0,
				aspect: OxiAppConstants.aspectRatio,
				savedMaxHeight: 0,
			}
		};

		this.state = {
			isEditing: false,
			isNewImage: false,
			src: null,
			filename:null,
			base64Image: null,
			imgAspectRatio: null,
			crop: (
				crop ? 
					crop : 
					({
						unit: '%',
						x: 0,
						y: 0,
						width: 0,
						height: 0,
						aspect: 1,
					})
			),
			ctrlsTransition:0,
			showSourceDialog:false,
		};

		this.ctrlsPageLeft = 50;
		this.ctrlsPageRight = -50;

		this._editPicture = this._editPicture.bind(this);
		this._addNewPicture = this._addNewPicture.bind(this);
		this._onCropChange = this._onCropChange.bind(this);
		this._handleSubmit = this._handleSubmit.bind(this);
		this.setupCropImgRoot = this.setupCropImgRoot.bind(this);
		this._onSelectFile = this._onSelectFile.bind(this);
		this.pageLeft = this.pageLeft.bind(this);
		this.pageRight = this.pageRight.bind(this);
		this._handleImageReceived = this._handleImageReceived.bind(this);
		this._handleImageLoad = this._handleImageLoad.bind(this);
		this.iniDimensions = this.iniDimensions.bind(this);
		this.setupFormRefs = this.setupFormRefs.bind(this);

		this.getOnloadHandler = this.getOnloadHandler.bind(this);
		this.orientImage = this.orientImage.bind(this);
		this.rotateImage = this.rotateImage.bind(this);
	}

	componentDidMount(){
		const {
			owner
		} = this.props;

		const {
			originaluri
		} = owner ? owner.pictureDto : ({});

		if(originaluri) this.props.getCoverPic(originaluri, this._handleImageReceived, 'original');
		else console.log('originaluri is null or undefined');
	}

	componentDidUpdate(prevProps){
		const {
			owner
		} = this.props;

		const {
			originaluri
		} = owner ? owner.pictureDto : ({});

		if(this.state.src !== originaluri){
			this.props.getCoverPic(originaluri, this._handleImageReceived, 'original');
		}
	}

	_handleImageReceived(event, data){
		console.log('setting profile img data')
		console.log('originaluri = ', this.props.owner.pictureDto.originaluri);
		console.log('is data null or undefined', (data == null || data == undefined));
		this.setState(prevState => ({
			...prevState,
			base64Image: 'data:image/jpeg;base64,' + data,
			src: this.props.owner.pictureDto.originaluri,
		}));
	}

	_editPicture(event){
		this.setState(prevState => ({
			...prevState,
			isEditing: true,
		}));
	}

	_addNewPicture(event){
		this.setState(prevState => ({
			...prevState,
			isEditing: true,
		}));
	}

	_onCropChange(pixelCrop, percentCrop){
		this.setState(prevState => ({
			...prevState,
			crop:{
				...prevState.crop,
				...percentCrop,
			}
		}));
	}

	_handleSubmit(event) {
		event.preventDefault();

		//methods
		const {
			addProfilePic,
			cropProfilePic,
		} = this.props;

		//variables
		const {
			images,
		} = this.props;

		let isCropping = false;


		
		this.state.isNewImage ? 
			addProfilePic(this.state.base64Image, JSON.stringify(this.state.crop)) :
			cropProfilePic(JSON.stringify(this.state.crop));
			//reaload images
			//this.forceUpdate();
		

		//event.preventDefault();
	}

	_handleImageLoad(img){
		this.setState({
			imgAspectRatio: img.naturalWidth / img.naturalHeight,
		});
	}

	iniDimensions(aspectRatio, isRootPortrait){
		var result = {};
		const frameAspectRatio = this.cropImgRoot.clientWidth / this.cropImgRoot.clientHeight;

		if(isRootPortrait){
			switch(true){
				// Landsape or square image
				case aspectRatio >= 1:
					result = {height: 'auto', width: '100%'};
					break;
	
				// Image height is less than the crop root when both widths are equal
				case aspectRatio < 1 && aspectRatio >= frameAspectRatio:
					result = {height: 'auto', width: '100%'};
					break;
	
				// Image height is greater than the crop root when both widths are equal
				case aspectRatio < frameAspectRatio:
					result = {height: '100%', width: 'auto'};
					break;
	
				default:
					break;
			}
		}
		else{
			switch(true){
				// portrait or square image
				case aspectRatio <= 1:
					result = {height: '100%', width: 'auto'};
					break;
	
				// Image width is less than the crop root when both heights are equal
				case aspectRatio > 1 && aspectRatio <= frameAspectRatio:
					result = {height: '100%', width: 'auto'};
					break;
	
				// Image width is greater than the crop root when both heights are equal
				case aspectRatio > frameAspectRatio:
					result = {height: 'auto', width: '100%'};
					break;
	
				default:
					break;
			}
		}

		//if(isRootPortrait){
		//	result = (aspectRatio > 1 ? {height: '100%', width: 'auto'} : {height: 'auto', width: '100%'});
		//}
		//else{
		//	result = (aspectRatio > 1 ? {height: 'auto', width: '100%'} : {height: '100%', width: 'auto'});
		//}

		return result;
	}

	setupCropImgRoot(div){
		//div ? div.className = FormStyles.imgEditContainer_div : null;  //Don't do this
		div ? div.style.cssText =  'display: flex; justify-content: center; align-items: center;' : null;
		this.cropImgRoot = div;

		//if(div && this.state.crop.width == 0 && this.state.crop.height == 0 && div.naturalHeight && div.naturalWidth){
		//	var cropDim = .8 * (div.naturalHeight > div.naturalWidth ? div.naturalHeight : div.naturalWidth);

		//	this.setState(prevState => ({
		//		...prevState,
		//		crop:{
		//			...prevState.crop,
		//			width: cropDim,
		//			height: cropDim,
		//		}
		//	}));
		//}
	}

	_onSelectFile(event, sourceFiles){
		const files = sourceFiles || event.target.files;

		if (files && files.length > 0) {
			const reader = new FileReader();

			
			reader.onloadend = (event) => {
				new Promise((resolve, reject) => {
					resolve(this.getOnloadHandler(0, this, null, 0, [reader])(event));
				})
				.then(values => {
					this.setState(prevState => ({
						...prevState,
						base64Image: values[0].src,//reader.result,
						rotation: values[0].rotation,
						crop:{
							...prevState.crop,
							rotation: values[0].rotation,
						},
						isEditing: true,
						ctrlsTransition: prevState.ctrlsTransition + this.ctrlsPageRight,
						isNewImage: true,
					}));
				});
			}
			// reader.addEventListener('load',(this) => this.setState({src: reader.result}), false);
			//reader.readAsDataURL(files[0]);
			reader.readAsArrayBuffer(files[0]);
		}
	}

	pageLeft(){
		this.setState(prevState => ({
			...prevState,
			ctrlsTransition: 0,//prevState.ctrlsTransition + this.ctrlsPageLeft,
		}))
	}

	pageRight(){
		this.setState(prevState => ({
			...prevState,
			ctrlsTransition:-50,//prevState.ctrlsTransition + this.ctrlsPageRight,
		}))
	}

	setupFormRefs(parent){
		const setRef = (refType, element) => {
			//this[refType] ? null : this.setState(this.state);
			this[refType] = element ? element : this[refType];
		}

		if(parent){
			for(let i = 0; i < parent.children.length; i++){
				var element = parent.children[i];

				switch(parent.children[i].id){
					case 'fileInput':
						setRef(element.id, element);
						break;
	
					case 'submitButton':
						setRef(element.id, element);
						break;
	
					default:
						break;
				}
			}
		}
		else{
			//this.setState(this.state);
		}
	}


	getOnloadHandler(contentId, this3, images, ti, readers){

		return( async (event) => {

			const headerOffsets ={
				APP1_MARKER: 2,
				APP1_DATA_SIZE: 2,
				EXIF_HEADER: 6,
				TIFF_HEADER: 8,
			}

			const totalHeaderoffset = Object.keys(headerOffsets).reduce((accum, key) => (accum + headerOffsets[key]), 0);

			let exifData = {};
			let subIFDData = {};
			let view = new DataView(readers[ti].result); // ?
			
			if(view.getUint16(0, false) !== 0xFFD8){
				console.log('error -2: Not a JPEG format')
			}

			var length = view.byteLength;
			// Skip SOI Marker and set offset on APP1 Marker
			let offset = 2;
			// Stores the value of the exifOffset directory.
			let subIFDOffset = null;
			// Stores the adx of the exifOffset directory value.
			var exifOffsetAdx = null;

			// Extracts the IFD value given the entry number.  This is invoked while looping through tags below.
			// Each tag entry is 12 bytes.
			// [ Tag Number ] [ data format ] [ # of components ] [ data value or offset to data value]
			//     2 bytes        2 bytes          4 bytes                     4 bytes 
			const getIFDValueFromEntry = (entry, tagLUT, ifdOffset) => {

				// Note: entry initially 0
				let tagNumber = view.getUint16(ifdOffset + (entry * 12), little);
				let dataFormat = view.getUint16(ifdOffset + (entry * 12) + 2, little);
				let componentCount = view.getUint32(ifdOffset + (entry * 12) + 4, little);
				let bytesPerComponent = OxiAppConstants.exifDataFormats[dataFormat];

				let tagName = tagLUT[tagNumber] ? tagLUT[tagNumber].name : tagLUT[tagNumber];
				tagName ? console.log('tagNumber = ', tagNumber, ', tagName = ', tagName, ', dataFormat = ', dataFormat, ', bytesPerComponent = ', bytesPerComponent, ', componentCount = ', componentCount) : null;
				//Determine if the data value is gt. 4 bytes and is instead referenced by an ifdOffset value.
				let sizeOfValue = bytesPerComponent * componentCount;
				let isValueOffset = sizeOfValue > 4;

				if(tagName){												
					var value = null;
					//if entry value is too large, store its ifdOffset
					var offsetToValue = null;
					var entryOffset = ifdOffset + (entry * 12) + 8;

					//Don't know why 12 is added.  It just works.
					offsetToValue = isValueOffset ? (view.getUint32(entryOffset, little) + 12) : entryOffset;

					//const getNextAdx = (cc) => (offsetToValue + 12 + (bytesPerComponent * cc));
					const getNextAdx = (cc) => (offsetToValue + (bytesPerComponent * cc));

					var prevC = 0;  // TODO: There is a bug here where c does not increment.  This is a work around until properly fixed

					for(var c = 0; c < componentCount; c++){
						if(prevC > 0 && prevC === c){
							throw("infinit loop in IDF parsing!");
							//console.error("infinit loop in IDF parsing!")
							break;
						}

						prevC = c
						//unsigned formats
						if(dataFormat < 6){
							switch(dataFormat){

								//unsigned byte
								case 1:

								//ascii strings
								case 2:
									value = (value || '') + String.fromCharCode( view.getUint8( getNextAdx(c), little ));
									break;	
								
								//unsigned short
								case 3:
									value = (value << (bytesPerComponent * 8)) | view.getUint16( getNextAdx(c), little);
									//value = view.getUint16( getNextAdx(c), little);
									break;
								
								//unsigned long
								case 4:
									value = (value << (bytesPerComponent * 8)) | view.getUint32( getNextAdx(c), little);
									//value = view.getUint32( getNextAdx(c), little);
									break;
								
								// Unsigned rational
								// Special case where value is 8 bytes; first 4bytes represent numerator, and last 4 bytes represent denominator
								case 5:
									var numerator = view.getUint32( getNextAdx(c), little);
									var denominator = view.getUint32( getNextAdx(c+0.5), little);
									value = `${numerator}/${denominator}`;
									break;
	
								default:
									value = (value << (bytesPerComponent * 8)) | view.getUint16( getNextAdx(c), little);
									break;
							}
						}

						//signed formats
						else{
							switch(dataFormat){	

								//signed Byte
								case 6:
								
								//undefined
								case 7:
									break;

								//signed short
								case 8:
									value = (value << (bytesPerComponent * 8)) | view.getInt16( getNextAdx(c), little);
									break;
								
								//signed long
								case 9:
									value = (value << (bytesPerComponent * 8)) | view.getInt32( getNextAdx(c), little);
									break;
		
								// Signed rational
								// Special case where value is 8 bytes; first 4bytes represent numerator, and last 4 bytes represent denominator
								case 10:
									var numerator = view.getInt32( getNextAdx(c), little);
									var denominator = view.getInt32( getNextAdx(c+0.5), little);
									value = `${numerator}/${denominator}`;
									break;
		
								//single float
								case 11:
									value = (value << (bytesPerComponent * 8)) | view.getFloat32( getNextAdx(c), little);
									break;
								
								//double float
								case 12:
									value = (value << (bytesPerComponent * 8)) | view.getFloat64( getNextAdx(c), little);
									break;
		
								default:
									value = (value << (bytesPerComponent * 8)) | view.getInt16( getNextAdx(c), little);
									break;
							}
						}
					}

					//get the address to the Exif SubIFD (exifOffset will be <= 4 bytes)
					if(tagName === 'exifOffset'){
						//exifOffsetAdx = ifdOffset + (entry * 12) + 8;
						subIFDOffset = value + 12;//totalHeaderoffset + 2 + 4;
					}

					return ({[tagName] : value});
				}

				return ({});
			}

			while(offset < length){
				if(view.getUint16(offset + 2, false) <= 8){
					console.log('undefined');// ?
					break;//return;
				}

				var marker = view.getUint16(offset, false);
				offset += 2; 

				if(marker == 0xFFE1){
					// Look ahead up to the first 2 bytes of Exif Header to check if Exif or Ascii data type
					if(view.getUint32(offset += 2, false) != 0x45786966){
						console.log('Exif header not defined');
						break;//return;
					}

					// Determine Intel or Motorola byte alignment 
					// Note:  Exif Header end with 2 bytes 0x00
					var little = view.getUint16(offset += 6, false) == 0x4949;

					// Set offset to the start of IFD (Image File directory).
					offset += view.getUint32(offset + 4, little);
					var ifdStart = offset;
					var tagCount = view.getUint16(offset, little);

					// Skip first 2 bytes in IFD (inidcating number of entries in the IFD).
					offset += 2; 


					// Loop through tags in IFD.
					for(var i = 0; i < tagCount; i++){

						var entry = getIFDValueFromEntry(i, OxiAppConstants.exifTags, offset);

						exifData = {
							...exifData, 
							...{
								//[tagName]: (view.getUint16(offset + (i * 12) + 8, little)) 
								...entry
							}
						}											
					}

					// Build subIFD (digitizer data) object
					// Note: this block will update subIFDOffset to jump to sub IDF, so all directory entries should be processed.
					if(subIFDOffset){
						//subIFDOffset = subIFDOffset == 238 ? 226 : subIFDOffset; 
						// Position subIFDOffset to the beginning of subIFD.
						//subIFDOffset += (12 * exifOffsetAdx) + subIFDOffset;
						//offset = subIFDOffset;
						// Get the directory entry count of the subIFD
						var ifdTagCount = view.getUint16(subIFDOffset, little);
						// Skip first 2 bytes in subIFD (inidcating number of entries in the IFD).
						subIFDOffset += 2;

						for(var i = 0; i < ifdTagCount; i++){

							var entry = getIFDValueFromEntry(i, OxiAppConstants.subIFDTags, subIFDOffset);
							
							subIFDData = {
								...subIFDData, 
								...{
									//[tagName]: (view.getUint16(subIFDOffset + (i * 12) + 8, little))														
									...entry 
								}
							}	
						}

						subIFDOffset = null;
					}
				}

				else if((marker & 0xFF00) != 0xFF00){
					//
					break;
				}

				else{
					offset += view.getUint16(offset, false);
				}
			}

			exifData = {
				...exifData,
				subIFDData,
			}

			console.log('exifData = ', exifData);
			var rotation = 0;
			var image = new Image();
			image.crossOrigin = "Anonymous";
			var imgData = arrayBufferToDataURL(readers[ti].result, 'image/jpeg');

			var isPortrait = exifData.subIFDData.exifImageHeight > exifData.subIFDData.exifImageWidth ? 
				(true) : 
				exifData.subIFDData.exifImageHeight = exifData.subIFDData.exifImageWidth ? 
					(undefined) : 
					(false) ;


			// Rotate image based on EXIF orientation.
			// Camera Orientation	correction (degrees clockwise rotation).
			// 1 : ┴ 				0
			// 8 : ├				270
			// 3 : ┬				180
			// 6 : ┤				90

			//Portrait is the default orientation
			if(isPortrait){
				switch(true){
					case exifData.orientation === 1:
						rotation = 0; //for testing
						break;

					case exifData.orientation === 8:
						rotation = 270;
						break;

					case exifData.orientation === 3:
						rotation = 180;
						break;

					case exifData.orientation === 6:
						rotation = 90;
						break;

					default:
						break;
				}
			}

			//Landscape is the default orientation
			else if(!isPortrait || isPortrait === undefined){
				switch(true){
					case exifData.orientation === 1:
						rotation = 0; //for testing
						break;

					case exifData.orientation === 8:
						rotation = 270;
						break;

					case exifData.orientation === 3:
						rotation = 180;
						break;

					case exifData.orientation === 6:
						rotation = 90;
						break;

					default:
						break;
				}								
			}

			// Rotate image
			//if(rotation !== 0){
			imgData = await new Promise((resolve, reject) => {		
				var rotImgData = imgData;								

				image.onload = async function(){											
					if(rotation !== 0){
						var rotImgData = await this3.orientImage(image, rotation);
						resolve(rotImgData);
					}
				}

				image.src = rotImgData;
				resolve(rotImgData);
			});
			//}

			console.log(`image object {contentId:${contentId}} = `, image)
			return({
				[`${contentId}`]:{
					...this3.imageDataTemplate,
					//srcFileRef: this3.props.addedContents.byIds[contentId].picture,
					src: imgData,
					cropping: true,
					rotation: rotation,
					crop:{
						...this3.imageDataTemplate.crop,
						rotation: rotation,
					},
					exifData:{
						...exifData
					}							
				}
			});
		});
	};


	rotateImage(img, rotation){
		return new Promise((resolve, reject) => {
			const canvas = document.createElement('canvas');
			const ctx = canvas.getContext('2d');
			var imageWidth = img.naturalWidth;
			var imageHeight = img.naturalHeight;
			var aspectRatio = imageWidth/imageHeight;

			canvas.width = rotation === 90 || rotation === 270 ? imageHeight : imageWidth;
			canvas.height = rotation === 90 || rotation === 270 ? imageWidth : imageHeight;
			var tx = 0.5 * canvas.width;// imageWidth;
			var ty = 0.5 * canvas.height;// imageHeight;
			var canvasAspectRatio = canvas.width / canvas.height;
			
			ctx.translate(tx, ty);
			ctx.rotate(rotation * Math.PI/180);

			//horizontal img
			//if(aspectRatio >= 1){		 
			if(canvasAspectRatio >= 1){
			 //ctx.translate(-ty, -tx);
			 ctx.translate(-tx, -ty);
			}
			//vertical img
			else{	
				ctx.translate(-ty, -tx) 
			}

			ctx.drawImage(img, 0, 0, imageWidth, imageHeight, 0, 0, imageWidth, imageHeight);
			resolve(canvas);
		});
	}

	async orientImage (img, rotation){	
		var canvas = await this.rotateImage(img, rotation);
		return canvas.toDataURL('image/jpeg', 1);
	}



	render(){
		const {
			cancelAction,
			onFolderSelect,
		} = this.props;

		const {
			currentImage,
			isImageSourceModalOpen,
		} = this.props;

		const eppCtrl_div = {
    		'display': 'inline-block',
    		'vertical-align': 'top',
    		'font-size': '24px',
    		'width': '48%',
    		'height': 'inherit',
    		'line-height': '40px',
    		'text-align': 'center',
		}

		const page1ButtonStyles = this.state.base64Image ? 
			({
				width: '33%',
			}) :
			({});

		const deviceImageSizing = {
    		width: '100%',
    		height: 'auto',
		}

		const desktopImageSizing = {
			width: 'auto',
			height: '100%',
		}

		// Async method invoked when adding photos on mobile device.
		// Either sources photos from device files or camera depending on user selection.
		const sourceMobilePhoto = (e, sourceType) => {
			console.log('event detail index = ', e.detail.index);
		
			//navigator.camera.sourceType = sourceType;

			if(sourceType != null && sourceType != undefined){			
				const onCameraSuccess = (imgURL) => {
					// resolveLocalFileSystemURL from cordova-plugin-file
					window.resolveLocalFileSystemURL(imgURL, (entry) => {
						const onFileSuccess = (file) => this._onSelectFile(e, [file]);
						const onFileFail = (error) => console.error(error);
						entry.file(onFileSuccess, onFileFail);
					});
				
					console.log("picture retreived successfully");
				};
				
				const onCameraFail = () => {
					console.log("picture retreival failed");
				};
				
				navigator.camera.getPicture(onCameraSuccess, onCameraFail, {
					quality: 100, 
					destinationType: navigator.camera.DestinationType.FILE_URI,
					sourceType: sourceType, 
				});
			}

			this.setState(prevState => ({
				...prevState, 
				showSourceDialog: false
			}));
		}

		var content = null;

		if(this.state.isEditing){ 
			content = (
				<ReactCrop
					//className={ReactCropStyles}
					//rotation={images[contentState.selected].rotation}
					//This is a percentage of actual image height wrp <img> tag height
					//maxHeight={this.maxHeight}
					//maxWidth={100}
					//minY={this.minYPercent}
					style={{
						'max-height': '100%',
						'max-width': '100%',
						height:  'auto',
						width: 'auto',
						//...(
						//	isDevice ? 
						//	{
						//		...deviceImageSizing
						//	} :
						//	{
						//		...desktopImageSizing				
						//	}
						//)
					}}
					imageStyle={{
						'max-height': this.cropImgRoot.clientHeight,
						'max-width': this.cropImgRoot.clientWidth,
						...(this.iniDimensions(this.state.imgAspectRatio, isDevice))
					}}
					cropImgRoot={this.cropImgRoot}
					src={this.state.base64Image}
					crop={this.state.crop}
					onImageLoaded={(imageElement) => {this._handleImageLoad(imageElement)} }
					//onComplete={this._onCropComplete}
					onChange={this._onCropChange}
					//setupImageRef={this.props.setupImageRef}
					//flag={this.state.flag}
					ruleOfThirds={true}
					circularCrop={true}
					//renderComponent={
					//	<div
					//		style={{
					//			display: 'flex',
					//			'justify-content': 'center',
					//			'align-items': 'center',
					//			height: 'inherit',
					//			width: 'inherit,'
					//		}}
					//	>
					//		<img 
					//			style={{
					//				float: 'unset',
    				//				'max-width': 'unset',
    				//				'object-fit': 'cover',
    				//				display: 'inline',
    				//				...(
    				//					isDevice  ?
    				//						{
    				//							...(this.iniDimensions(this.state.imgAspectRatio, isDevice))
    				//							//width: '100%',
    				//							//height: 'auto',
    				//							//float: 'unset',
    				//						} : 
    				//						{}
    				//				)
					//			}}
					//			className={FormStyles.imgEdit_img}
					//			src={this.state.base64Image}
					//			onClick={this.props.onImageClick} 
					//			onLoad={(imgRef) => this._handleImageLoad(this.props.imageElement)} 
					//			//ref={this.props.setupImageRef}
					//			loading="lazy" 
					//		/>	
					//	</div>
					//}
				/>
			)
		}
		else{			
			content = (
				<img 
					style={{
						float: 'unset',
    					'max-width': 'unset',
    					'object-fit': 'cover',
    					display: 'inline',
    					...(
    						isDevice  ?
    							{
    								width: '100%',
    								height: 'auto',
    								float: 'unset',
    							} : 
    							{}
    					)
					}}
					className={FormStyles.imgEdit_img}
					src={this.state.base64Image}
					onClick={this.props.onImageClick} 
					onLoad={(imgRef) => this._handleImageLoad(imgRef)} 
					//ref={this.props.setupImageRef}
					loading="lazy" 
				/>	
			)
		}

		// Invoke folder selection callback to force open the IMAGE_SOURCE modal
		if(
			isDevice && 
			this.state.showSourceDialog && 
			!isImageSourceModalOpen ){
			onFolderSelect(null, (e, source) => sourceMobilePhoto(e, source));
		}

		return(
			<div 
				className={Styles.modal}
				style={{
					...(
						isDevice ? 
							{} : 
							{
								position: 'relative',
								width: '500px',
							}
					)
				}}
				onClick={(event) => {
					event.stopPropagation();
					//cancelAction();
				}}
			>
				<form 
					enctype="multipart/form-data" style={{positon:'absolute','text-align':'center',display:'inline'}}
					ref={div => {
						this.setupFormRefs(div)
					}}
				>
					<input 
						id="fileInput" 
						//ref={input => {
						//	this.setupFormRefs(input, 'fileInput');
						//	//this.fileInput ? null : this.setState(this.state);
						//	//this.fileInput = input ? input : this.fileInput;
						//}}
						type="file" 
						//multiple name="imageFile" 
						//onChange={this._onSelectMultipleFiles/*this._onSelectFile*/} 
						onChange={this._onSelectFile}
						style={{display:'none'}} 
					/>
					<Button 
						id="submitButton" 
						style={{
	
						}}
						label="submit" 
						//ref={button => {
						//	this.setupFormRefs(button, 'button');
						//}}
						onClick={e => this._handleSubmit(e)} style={{display:'none'}}
					/>
				</form>
				<div 
					className={FormStyles.editProfilePic_div}
					onClick={event => {event.stopPropagation()}}
				>
					<div 
						className={FormStyles.eppHeader_div}
					>
						<div
							style={{
								display: 'flex',
								//'justify-content': 'center',
								'padding-left':'18px',
								'align-items': 'center',
								height: '100%',
								width: '100%',
								'font-size': '2.4rem',
								'font-weight': 'bolder',
								color: 'var(--color-02-shade-02)',
							}}
						>
							Profile Picture
						</div>
						<IconButton
							onClick={(event) => cancelAction(this.props.formType)}
							icon="cancel"
							style={{
								...(
									isDevice ? 
										{} :
										{
											position:'absolute',
											top:'0px',
											right:'0px',
										}
								)
							}}
						/>
					</div>
					<div 
						className={FormStyles.eppPicture_div}
						style={{
							'max-width': 'unset',
							...(
								isDevice ?
									{
										iwdth: '100%',
										height: 'auto',
										'border-radius': 'unset',
									} : 
									{}
							)							
						}}
						ref={div => this.setupCropImgRoot(div)} 						
					>
						{
							content ? 
								content : 
								<i class="material-icons" style={{'font-size': 'calc(.90*500px)', color: 'var(--color2)'}}> account_circle </i> 
						}
					</div>
					<div className={FormStyles.editProfilePicCtrls_div}>
						<div 
							className={FormStyles.buttonHorizontalSlider_div}
							style={{transform: `translateX(${this.state.ctrlsTransition}%)`}}
						>

							<div 
								id="ctrlPage1"
								className={FormStyles.eppDisplayedControls_div} 
								style={this.state.ctrlsTransition === 0 ? ({opacity: 1}) : ({opacity: 0})}
							>
								<IconButton
									onClick={this._editPicture}
									icon="edit"
									//style={{...eppCtrl_div, ...page1ButtonStyles}} 
								/>
								<label 
									for="fileInput" 
									style={{
										//'margin-right':'5%',
										'width':'auto'
									}}>
									<IconButton
										//onClick={this._addNewPicture}
										icon="add_a_photo"
										onClick={(e) => {
											if(isDevice){ 
												onFolderSelect(null, (e, source) => sourceMobilePhoto(e, source))
											}
											else if (this.fileInput){
												this.fileInput.click(e);
											}
										}}
										//style={{...eppCtrl_div, ...page1ButtonStyles}}
									/>
								</label>
		
  								{
  									// If image is already loaded in browser
  									this.state.base64Image ? 
  										<IconButton
											onClick={(event) => {
												this.pageRight();
												//this.forceUpdate();
											}}
											icon="arrow_forward"
											iconName={null}
											//style={{display:buttonDisplay, 'margin-top':'8px'}} 
											//style={{...eppCtrl_div, ...page1ButtonStyles}}
										/> : 
										null
  								}
  							</div>	

							<div 
								id="ctrlPage2"
								className={FormStyles.eppDisplayedControls_div} 
								style={this.state.ctrlsTransition === 0 ? ({opacity: 0}) : ({opacity: 1})}
							>
								<IconButton
									onClick={(event) => {
										this.pageLeft();
										//this.forceUpdate();
									}}
									icon="arrow_back"
									//iconName={null}
									//style={eppCtrl_div}
								/>
								<label 
									for="submitButton" 
									style={{
										'display': 'flex',
										'flex-direction': 'column',
										'justify-content': 'center',
									}}
								>
									{/*<div 
										className={this.props.imgFormControlStyle}
										style={{width:'100%'}}
										onMouseOver={(event) => this._handleIconHover(event, 'submit', true)}
										onMouseLeave={(event) => this._handleIconHover(event, 'submit', false)}>							
										<SvgIcon name={'OkIcon'} hovered={this.state.submitHovering}/>
									</div>*/}
									<Button
										//icon="cloud_upload"
										theme={["textPrimaryOnDark", "primaryBg"]}
										label='save'
										labelSize='12px'
										raised
										onClick={this.submitButton ? e => this.submitButton.click(e) : null}
										//style={eppCtrl_div} 
									/>
								</label>
  							</div>
						</div>
					</div>
				</div>
			</div>
		);
	}
}

export class SourceSelectForm extends React.Component{
	constructor(props){
		super(props);
	}

	render(){
		// Methods
		const {
			submitAction,
			cancelAction,
			imageSourceCallback,		
		} = this.props;

		// Variables
		const {
			isShown,
			sourceMobilePhoto,
		} = this.props;

		const listItemStyle = {
			'border-bottom': 'solid 1px var(--color-02-shade-01)',
			'font-size':'14px',
			color:'var(--color-01)',
		}
		const listIconStyle = {
			color: "var(--color-02-shade-01)",
		}
		
		return(
			<div style={{
				//height: '33vh',
				display: 'flex',
   				'flex-direction': 'column',
   				'justify-content': 'center',
			}}>
					{/*<MenuItem fontSize="1.8rem">Camera</MenuItem>
					<MenuItem fontSize="1.8rem">File</MenuItem>*/}
							<SimpleListItem 
								role="menuitem" 
								tabindex="0" 
								selected={false}
								text="Camera"
								graphic="add_a_photo" 
								listIconStyle={{
									...listIconStyle
								}}
								onClick={e => {
									imageSourceCallback(e, Camera.PictureSourceType.CAMERA);
									submitAction();
								}}
								style={{
									...listItemStyle,
								}}
							/>
							<SimpleListItem 
								role="menuitem" 
								tabindex="0" 
								selected={false}
								text="Storage"
								graphic="folder_open" 
								listIconStyle={{
									...listIconStyle
								}}
								onClick={e => {
									imageSourceCallback(e, Camera.PictureSourceType.PHOTOLIBRARY);
									submitAction();
								}}
								style={{
									...listItemStyle,
								}}
							/>
							<SimpleListItem 
								role="menuitem" 
								tabindex="0" 
								selected={false}
								text="Cancel"
								graphic="cancel" 
								listIconStyle={{
									...listIconStyle
								}}
								style={{
									...listItemStyle,
									'border-bottom':'none',
								}}
								onClick={e => {
									// Close modal and do nothing
									cancelAction();
								}}
							/>
			</div>
		);
	}
}

export class ItemForm extends React.Component{
	constructor(props){
		super(props);

		this.formType = {
			type1:'RETAILER TAGS',
			type2:'USER TAGS'
		}

		var type1Entry = {
			retailer:'',
			item:'',
			size:'',
		};

		var type2Entry = {
			retailer:'',
			apparelType:'',
			size:'',
			uDItem:'',
		};

		const customDisabledFields = Object.keys(type2Entry).reduce((accum, key, ind) => ({...accum, [key]: (ind == 0 ? false : true)}), {});
		const existingDisabledFields = Object.keys(type1Entry).reduce((accum, key, ind) => ({...accum, [key]: (ind == 0 ? false : true)}), {});

		this.type1SearchSelection = 'type1SearchSelection';
		this.type2SearchSelection = 'type2SearchSelection';

		this.state = {
			selectedFormType:this.formType.type1,
            isAddBtnEnabledForExisting: false,
            isAddBtnEnabledForCustom: false,
            customDisabledFields,
            existingDisabledFields,
			type1Entry,
			type1SearchSelection:{
				retailer:{},
				item:{},
				size:{},			
			},
			type2Entry,
			type2SearchSelection:{
				retailer:{},
				apparelType:{},
				size:{},			
				uDItem:{},
			},

			'types':[],
			'size':'',
			'retailer':'',
			'brand':'',
			'iconName':'',
			'doesSearchExist' : false,
		};

		this.type1EntryKeys = Object.keys(this.state.type1Entry);
		this.type2EntryKeys = Object.keys(this.state.type2Entry);
		this.prevAddedItemIds = [];

		this.hydrateType1Tasks = {
			[this.type1EntryKeys[0]]: () => ('retailer dropdown'),
			[this.type1EntryKeys[1]]: () => ('item dropdown'),
			[this.type1EntryKeys[2]]: () => ('size dropdown'),
		};

		this.hydrateType2Tasks = {
			[this.type2EntryKeys[0]]: () => ('retailer dropdown'),
			[this.type2EntryKeys[1]]: () => ('apparelType dropdown'),
			[this.type2EntryKeys[2]]: () => ('item dropdown'),
			[this.type2EntryKeys[3]]: () => ('size dropdown'),
		};

		this._handleInputFieldChange = this._handleInputFieldChange.bind(this);
		this._handleOnSubmit = this._handleOnSubmit.bind(this);
		this._handleDropdownSelected = this._handleDropdownSelected.bind(this);
		this._handleDropDownOptionSelected = this._handleDropDownOptionSelected.bind(this);
        this.enableAddButton = this.enableAddButton.bind(this);
        this.enableField = this.enableField.bind(this);
        this.disableFields = this.disableFields.bind(this);
	}

	componentDidUpdate(prevProps){
		this.prevAddedItemIds = [];

		// Assuming anything added to itemAllIds are appended, so the new ids are determined from the diff in lengths
		// Extract only number type ids which represent added unpersisted items
		this.prevAddedItemIds = this.props.itemAllIds.slice(prevProps.itemAllIds.length, this.props.itemAllIds.length).filter(id => typeof id === 'number');
		this.prevAddedItemIds.length > 0 && this.props.clientInvalidateAddedItems(this.prevAddedItemIds);
	}

	_handleInputFieldChange(event, entryType='', entryObj={}, searchResultType='', searchResultObj={}){
		const entryObjKey = Object.keys(entryObj)[0];

		this.setState(prevState => {
			var entryObjectKey = Object.keys(entryObj)[0];
			prevState[entryType][entryObjectKey] = entryObj[entryObjectKey];
			
			const result = {
				...prevState,
				[entryType]:{
					...prevState[entryType],
					//...entryObj,
				},
				/**
				* Have to detect when entryObj contains retailer property because retailer
				* name in type2SearchSelection.retailer object is saved as name property.
				*/
				...(
					(/^(type2)/).test(entryType) ? 
						// Update state with entered value
						{
							type2SearchSelection: {
								...prevState.type2SearchSelection,
								[entryObjKey]: {
									...prevState.type2SearchSelection[entryObjKey],
									[(entryObjKey === 'retailer' ? 'name' : entryObjKey)]: entryObj[entryObjKey],
								}
							}
						} :
						// Clear previously selected value if input changes
						{
							type1SearchSelection: {
								...prevState.type1SearchSelection,
								[entryObjKey]: {},
							}						
						}
				),
				[searchResultType]:{
					...prevState[searchResultType],
					...searchResultObj
				}
			};

			return result;
		});
	}

	_handleOnSubmit(event){
		let matchedBrand = Object.values(this.props.brands).filter((brand) => brand.name.toLowerCase().includes(this.state.brand.toLowerCase()));
		let matchedRetailers = Object.values(this.props.retailers).filter((retailer) => retailer.name.toLowerCase().includes(this.state.retailer.toLowerCase()));
		
		let itemEntity = null;

		if(this.state.selectedFormType === this.formType.type2/*"USER TAGS"*/){
			//Build custome user defined tag
			itemEntity = Object.assign(
				{}, 
				OxiAppConstants.EntityTemplates.ITEM, 
				{
					id: this.state.type2SearchSelection.uDItem.id || null,
					//positionx: this.props.itemLocation.positionx,
					//positiony: this.props.itemLocation.positiony,
					positionx: this.props.modals[OxiAppConstants.FormType.OUTFIT_PREVIEW].otherData.newItemLocation.positionx,
					positiony: this.props.modals[OxiAppConstants.FormType.OUTFIT_PREVIEW].otherData.newItemLocation.positiony,
					product: {
						...OxiAppConstants.EntityTemplates.CUSTOM_PRODUCT_TEMPLATE,
						handle: this.state.type2SearchSelection.uDItem.handle,
						udr: this.state.type2SearchSelection.retailer.name,
						uds: this.state.type2SearchSelection.size.name,
						onlineStoreUrl: 'tbd',
					},
					apparelType: this.state.type2SearchSelection.apparelType.id, 
					platform:OxiAppConstants.PLATFORM,
				}
			)
		}

		else{
			let {item, size, retailer} = this.state.type1SearchSelection;
			//Build existing tag
			this.props.createSizeGroup({ [size.id]: size} );
			itemEntity = Object.assign(
				{}, 
				OxiAppConstants.EntityTemplates.ITEM, 
				{
					id: item.id,
					//positionx: this.props.itemLocation.positionx,
					//positiony: this.props.itemLocation.positiony,
					positionx: this.props.modals[OxiAppConstants.FormType.OUTFIT_PREVIEW].otherData.newItemLocation.positionx,
					positiony: this.props.modals[OxiAppConstants.FormType.OUTFIT_PREVIEW].otherData.newItemLocation.positiony,
					product: {
						...OxiAppConstants.EntityTemplates.STANDARD_PRODUCT_TEMPLATE,
						...item.itemSnippet.product,
						//size: size,
						retailer: retailer,
					},
					////Note we store size in this way rather than adding it to the product object
					////This is done to be consistent in the way that size information is read from item entities
					////in both preview and edit modes
					////sizeChartDto:{
					//	...OxiAppConstants.EntityTemplates.ITEM.sizeChartDto,
					//	sizeGroupDtos: [{
					//		...OxiAppConstants.EntityTemplates.SIZE_GROUP,
					//		...size
					//	}]
					//}
					sizeChartDto: null,
					sizeGroupId: size.id,
					//platform: item.platform,
				}
			)
		}

		console.log('itemEntity = ', itemEntity);
		this.props.submitAction(itemEntity);		
		//var isItemInvalidated = false;

		//for(let id of this.props.entitiesStateReducer.items.clientInvalidated){
		//	if(id == item.id){
		//		isItemInvalidated = true;
		//		break;
		//	}
		//}

		//if(!isItemInvalidated){
		//	console.log("item.id = " + item.id)
		//	this.props.clientInvalidateAddedItems([item.id]);
		//}

		//TODO:  	commenting out line below, but there is a need to handle the ids of server persisted items as UUID
		// 			and any newly created item id as incremented integer... maybe calling edittingItem is not needed here
		//this.props.editingItem(this.props.itemAllIds);
		
		//this.props.cancelAction();
		this.props.navToOutfitPreviewModal();
	}

	//_handleDropdownSelected(event, selectionType, valueSelected){	
	_handleDropdownSelected(event, entryType, entryObj){		
		event.stopPropagation();
		//let {size} = entryObj;
		//size !== undefined && this.state.type1SearchSelection.item.id !== undefined ? 
		//	this.props.getSizeChartByItemId(this.state.type1SearchSelection.item.id) : 
		//	null;
	}

	_handleDropDownOptionSelected(event, selectionType='', entryType, valueObj){
		event.stopPropagation();		
		let {item} = valueObj;
		let objData = Object.values(valueObj)[0];
		// Different text field value sources produced from custom and existing items
		let value = 
			objData.name || 						// Case for name value from user defined item.
			objData.size ||							// Case for size value from user defined item.
            objData.handle ||                       // Case for handle from user defined item.
            objData.sizeLabel ||                    // Case for sizeLabel return from previous retailer item selection.
			objData.itemSnippet.product.handle      // Case for retailer value from exisitng item.
			//objData.id 		

		if(item){
			this.props.getSizeChartByItemId(item.id);
		}

		this.setState(prevState => ({
			...prevState,
			[selectionType]:{
				...this.state[selectionType],
				...valueObj
			},
			[entryType]:{
				...this.state[entryType],
				[Object.keys(valueObj)[0]]: value,
			}
		}));
	}

	_updateApparelTypes(event, data){
		this.setState(prevState => ({
			...prevState,
			types: data
		}))
	}

    enableAddButton(forExistingTab, isEnabled){
        this.setState(prevState => ({
            ...prevState,
            [forExistingTab ? "isAddBtnEnabledForExisting" : "isAddBtnEnabledForCustom"] : isEnabled,
        }));
    }	

    disableFields(fieldSetType, fields){
    	// Disable button for the calling Tab
    	if(fieldSetType == 'existingDisabledFields'){
    		this.enableAddButton(true, false);
    	}
    	else{
    		this.enableAddButton(false, false);
    	}

		this.setState(prevState => ({
			...prevState,
			[fieldSetType]: {
				...prevState[fieldSetType],
				...fields.reduce((accum, key) => ({...accum, [key]:true}), {})
			}
		}))
	}

	enableField(fieldSetType, field){
		this.setState(prevState => ({
			...prevState,
			[fieldSetType]: {
				...prevState[fieldSetType],
				[field]: false,
			}
		}))
	}

	render(){
		let retailerNames = [];	
		let brandNames = [];

		const itemFormButtons = {
			position: 'relative',
			display:'inline-block',
			width:'50%',
			'vertical-align':'top',			
		}

		if(this.props.brands !== undefined && this.props.brands !== null){
			//create and array of names from the the byIds object to pass to DropDownField component
			brandNames = Object.values(this.props.brands).map((brand, ind) => {
				return (brand.name)
			});
		}

		if(this.props.retailers !== undefined && this.props.retailers !== null){
			//create and array of names from the the byIds object to pass to DropDownField component
			retailerNames = Object.values(this.props.retailers).map((retailer, ind) => {
				return (retailer.name)
			});
		}

        const checkButtonIsEnabled = () => {
            let result = false;
            if(this.state.selectedFormType === this.formType.type1) return this.state.isAddBtnEnabledForExisting;
            else if(this.state.selectedFormType === this.formType.type2) return this.state.isAddBtnEnabledForCustom;
        }

		return(
				<CSSTransition 
					timeout={300}
					classNames="formViewContainer_div"
					in={true}
					unmountOnExit>
					<div 
						id="form_container_add_item"
						className={FormStyles.formViewContainer_div}
						style={this.props.compoundAIStyles}
					>
						<Theme use="secondary">
						<TabBar 
							style={{
								'text-align':'center', 
								height:'50px'
							}}
						> 
							<Tab			
								//className={this.state.selectedFormType === this.formType.type1 ? FormStyles['bangTab_div--selected'] : FormStyles.bangTab_div}
								onClick={event => this.setState({selectedFormType:this.formType.type1})}
								label={this.formType.type1}
								style={{height:'50px'}}
							>
							</Tab>
							<Tab
								theme="secondary"
								//className={this.state.selectedFormType === this.formType.type2 ? FormStyles['bangTab_div--selected'] : FormStyles.bangTab_div}
								onClick={event => this.setState({selectedFormType:this.formType.type2})}
								label={this.formType.type2}
								style={{height:'50px'}}
							>
							</Tab>
						</TabBar>
						</Theme>
						<CSSTransition
						    timeout={200}
						    classNames="retailerItemFormContainer"
						    in={this.state.selectedFormType === this.formType.type1}
						    unmountOnExit
                        >	
							<ExistingItems 
								allApparelTypes={this.props.allApparelTypes}
								getSuggestion={(uri) => this.props.getSuggestion(uri)}
								fieldsObj={this.state.type1Entry} 
								hydrateTasks={this.hydrateType1Tasks}
								handleInputFieldChange={(event, entryObj, searchResultObj) => this._handleInputFieldChange(event, 'type1Entry', entryObj, 'type1SearchPromise', searchResultObj)}
								handleDropdownSelected={(event, entryObj, searchResultObj) => this._handleDropdownSelected(event, 'type1Entry', entryObj, 'type1SearchPromise', searchResultObj)}
								handleDropdownOptionSelected={(event, valueObj) => this._handleDropDownOptionSelected(event, 'type1SearchSelection', 'type1Entry', valueObj) } 
								setKeyboardShown={this.props.setKeyboardShown}
								doesSearchExist={this.state.doesSearchExist}
                                enableAddButton={isEnabled => this.enableAddButton(true, isEnabled)}
                                isButtonEnabled={this.state.isAddBtnEnabledForExisting}
                                enableField={field => this.enableField("existingDisabledFields", field)}
                                disableFields={fields => this.disableFields("existingDisabledFields", fields)}
                                disabledFields={this.state.existingDisabledFields}
							/>
						</CSSTransition>
						<CSSTransition
						    timeout={200}
						    classNames="userItemFormContainer"
						    in={this.state.selectedFormType === this.formType.type2}
						    unmountOnExit
                        >	
							<CustomItems 
								allApparelTypes={this.props.allApparelTypes}
								slectedApparelTypeId={this.state.type2SearchSelection.apparelType.id}
								updateApparelTypes ={(data) => this._updateApparelTypes(data)}
								getApparelTypes={(uri) => this.props.getApparelTypes(uri)}
								getSuggestion={(uri) => this.props.getSuggestion(uri)}
								fieldsObj={this.state.type2Entry}
								hydrateTasks={this.hydrateType2Tasks}
								handleInputFieldChange={(event, entryObj, searchResultObj) => this._handleInputFieldChange(event, 'type2Entry', entryObj, 'type2SearchPromise', searchResultObj)}
								handleDropdownSelected={(event, entryObj, searchResultObj) => this._handleDropdownSelected(event, 'type2Entry', entryObj, 'type2SearchPromise', searchResultObj)}
								handleDropdownOptionSelected={(event, valueObj) => this._handleDropDownOptionSelected(event, 'type2SearchSelection', 'type2Entry', valueObj) }
								setKeyboardShown={this.props.setKeyboardShown}
								doesSearchExist={this.state.doesSearchExist}
                                enableAddButton={isEnabled => this.enableAddButton(false, isEnabled)}
                                isButtonEnabled={this.state.isAddBtnEnabledForCustom}
                                enableField={field => this.enableField("customDisabledFields", field)}
                                disableFields={fields => this.disableFields("customDisabledFields", fields)}
                                disabledFields={this.state.customDisabledFields}                                
							/>
						</CSSTransition>
						<div className={FormStyles.addItemCtrlContainer_div}>

							{/*<div className={FormStyles.addItem_div}>
								<div className={FormStyles.formL3Button} onClick={(event) => {this._handleOnSubmit(event)}}>
									{this.props.submitContext}
								</div>
							</div>*/}
							<Button
								theme="primary"
	 							icon="arrow_back"
								label="back"
								onClick={e => this.props.navToOutfitPreviewModal()}
							/>
							<Button
                                disabled={!(checkButtonIsEnabled())}
								theme={["textPrimaryOnDark", "primaryBg"]}
								unelevated
								trailingIcon="arrow_forward"
								label="add"
								onClick={e => this._handleOnSubmit(e)}								
							/>

							{/*<div style={{width:'100%'}}>
								<div className={FormStyles.cancelSelection_div}>
									<div 
										className={FormStyles.l1Button_div}
										style={{
											'text-align': 'right', 
											right: '17px'
										}}
										onClick={(event) => {
											//this.props.cancelAction;
											this.props.navToOutfitPreviewModal();
										}}
									>
										cancel
									</div>
								</div>
							</div>*/}
						</div>
					</div>
				</CSSTransition>
		);
	}
}

class ExistingItems extends React.Component{
	constructor(props){
		super(props);

		const isExplicitDown = Object.keys(props.fieldsObj).reduce((accum, key) => ({...accum, [key]: false}), {});
		//const fieldDisableState = Object.keys(props.fieldsObj).reduce((accum, key, ind) => ({...accum, [key]: (ind == 1 ? false : !!ind)}), {})

		this.state = {
			isExplicitDown,
			//fieldDisableState,
		};

		this.onInputChange = this.onInputChange.bind(this);
		this.setExplicitDown = this.setExplicitDown.bind(this);
		//this.disableFields = this.disableFields.bind(this);
		//this.enableField = this.enableField.bind(this);
	}


	onInputChange(event, key, fields, ind){
		this.props.handleInputFieldChange(event, {[key]: event.target.value}, null);
	
		if(key === 'item'){ this.props.getSuggestion(encodeURI(`${OxiAppConstants.routeURIs.search.a}?retailer=${this.props.fieldsObj['retailer']}&term=${event.target.value}`)); }
		else if(key === "retailer"){ this.props.getSuggestion(encodeURI(`${OxiAppConstants.routeURIs.search.b}?term=${event.target.value}`)); }
		else if(key === "size"){  }		

		const nextFields = fields.slice(ind+1);
		// Disable all fields below this field
		this.props.disableFields(nextFields)
		
        // Clear the value of each subsequent fields
		for(let field of nextFields){
			this.props.handleInputFieldChange(null, {[field]: ''}, null);
		}			
	}

	setExplicitDown(fieldType){
		if(fieldType){
			this.setState(prevState => ({
				...prevState,
				isExplicitDown:{
					//...prevState.isExplicitDown,
					...(Object.keys(prevState.isExplicitDown).reduce((accum, key) => ({...accum, [key]:false}), {})),
					[fieldType]: true,
				},
			}));
		}
	}

	setExplicitUp(fieldType){
		if(fieldType){
			this.setState(prevState => ({
				...prevState,
				isExplicitDown:{
					...prevState.isExplicitDown,
					[fieldType]: false,
				},
			}));
		}
	}

	//disableFields(fields){
	//	this.setState(prevState => ({
	//		...prevState,
	//		fieldDisableState: {
	//			...prevState.fieldDisableState,
	//			...fields.reduce((accum, key) => ({...accum, [key]:true}), {})
	//		}
	//	}))
	//}

	//enableField(field){
	//	this.setState(prevState => ({
	//		...prevState,
	//		fieldDisableState: {
	//			...prevState.fieldDisableState,
	//			[field]: false,
	//		}
	//	}))
	//}

	render(){

		return(
				<form className={FormStyles.addItemForm} action="" method="POST" autocomplete="off">
					{
						Object.keys(this.props.fieldsObj).map((key, ind, fields) => {
							console.log('key = ', key, ', fieldsObj = ', this.props.fieldsObj);
							return(
								<DropDownField 
									disabled={this.props.disabledFields[key]}
									key={key}
									isExistingTag={true}
									isExplicitDown={this.state.isExplicitDown[key]}
									onExplicitDown={(e) => this.setExplicitDown(key)}
									onExplicitUp={(e) => this.setExplicitUp(key)}
									context={0}
									fieldType={key} 
									onInputChange={(e) => {
										this.onInputChange(e, key, fields, ind);
									}} 
									inputValue={this.props.fieldsObj[key]}
									dropdownItemIds={null}
									allApparelTypes={this.props.allApparelTypes}
									dropdownSelected={(e, value) => this.props.handleDropdownSelected(e, {[key]: value})}
									dropdownOptionSelected = {(e, value) => {
										this.props.handleDropdownOptionSelected(e, {[key]: value});
										this.setExplicitUp(key);

										if(ind+1 < fields.length){
                                            // Enable the following field
                                            this.props.enableField(fields[ind+1]);
                                            // Disable the Add Button
                                            this.props.enableAddButton(false)
                                        }
                                        else{
                                            // Enable the Add Button
                                            this.props.enableAddButton(true)
                                        }
									}}
									hydrateTask={this.props.hydrateTasks[key]}
									style={{height:'50px'}}
									setKeyboardShown={this.props.setKeyboardShown}
									doesSearchExist={this.props.doesSearchExist}	
								/>
							);
						})
					}
				</form>
		);
	}
}

class CustomItems extends React.Component{
	constructor(props){
		super(props);
		this._getSuggestion = this._getSuggestion.bind(this);
		const isExplicitDown = Object.keys(props.fieldsObj).reduce((accum, key) => ({...accum, [key]: false}), {});

		this.state = {
			filteredApparelTypes: null,
			//fieldDisableState: Object.keys(this.props.fieldsObj).reduce((accum, key, ind) => ({...accum, [key]: !!ind}), {}),
			isExplicitDown,
		}

		//this.disableFields = this.disableFields.bind(this);
		//this.enableField = this.enableField.bind(this);
		this.setExplicitDown = this.setExplicitDown.bind(this);
		this.setExplicitUp = this.setExplicitUp.bind(this);
	}

	_getSuggestion(event, term){
		let filteredApparelTypes = (term !== null || term !== undefined) ? 
			this.props.allApparelTypes.filter((apparelType) => apparelType.name.toLowerCase().includes(term.toLowerCase())) : 
			null;

		this.setState(prevState => ({
			...prevState,
			filteredApparelTypes: filteredApparelTypes,
		}))
	}

	setExplicitDown(fieldType){
		if(fieldType){
			this.setState(prevState => ({
				...prevState,
				isExplicitDown:{
					//...prevState.isExplicitDown,
					...(Object.keys(prevState.isExplicitDown).reduce((accum, key) => ({...accum, [key]:false}), {})),
					[fieldType]: true,
				},
			}));
		}
	}

	setExplicitUp(fieldType){
		if(fieldType){
			this.setState(prevState => ({
				...prevState,
				isExplicitDown:{
					...prevState.isExplicitDown,
					[fieldType]: false,
				},
			}));
		}
	}

	//disableFields(fields){
	//	this.setState(prevState => ({
	//		...prevState,
	//		fieldDisableState: {
	//			...prevState.fieldDisableState,
	//			...fields.reduce((accum, key) => ({...accum, [key]:true}), {})
	//		}
	//	}))
	//}

	//enableField(field){
	//	this.setState(prevState => ({
	//		...prevState,
	//		fieldDisableState: {
	//			...prevState.fieldDisableState,
	//			[field]: false,
	//		}
	//	}))
	//}

	render(){
		return(
				<form className={FormStyles.addItemForm} action="" method="POST" autocomplete="off">

					{
						Object.keys(this.props.fieldsObj).map((key, ind, fields) => (
							<DropDownField 
								disabled={this.props.disabledFields[key]}
								isExistingTag={false}
								key={ind}
								context={1}
								fieldType={key} 
								filteredApparelTypes={this.state.filteredApparelTypes === null ? (this.props.allApparelTypes) : (this.state.filteredApparelTypes)}
								onInputChange={(event) => {
									if(key === 'retailer'){ this.props.getSuggestion(encodeURI(`${OxiAppConstants.routeURIs.search.c}?retailer=${event.target.value}`)); }
									// Get all apparel types
									else if(key === "apparelType"){ this.props.getSuggestion(encodeURI(`${OxiAppConstants.routeURIs.search.e}`)); }
									else if(key === "uDItem"){ this.props.getSuggestion(encodeURI(`${OxiAppConstants.routeURIs.search.f}?term=${event.target.value}&retailer=${this.props.fieldsObj.retailer}&apparelTypeId=${this.props.slectedApparelTypeId}&sizeLabel=${this.props.fieldsObj.size}`)); }
									else if(key === "size"){ this.props.getSuggestion(encodeURI(`${OxiAppConstants.routeURIs.search.d}?size=${event.target.value}`)); }
									
									this.props.handleInputFieldChange(event, {[key]: event.target.value}, null);

									const nextFields = fields.slice(ind+1);
									// Disable all fields below this field
									this.props.disableFields(nextFields)
									// Clear the value of each subsequent fields
									for(let field of nextFields){
										this.props.handleInputFieldChange(null, {[field]: ''}, null);  
									}
								}} 
								inputValue={this.props.fieldsObj[key]}
								dropdownItemIds={null}
								dropdownNames={Object.keys(OxiAppConstants.ItemTypesByIconName)}
								dropdownSelected={(value) => {
									if(key === 'apparelType' && this.props.allApparelTypes.length === 0){
										this.props.getApparelTypes(encodeURI(`${OxiAppConstants.appUris.a}`));
									}

									this.props.handleDropdownSelected(event, {[key]: value});
								}}
								dropdownOptionSelected = {(event, value) => {
									this.props.handleDropdownOptionSelected(event, {[key]: value})
									this.setExplicitUp(key);

                                    if(ind+1 < fields.length){
                                        // Enable the following field
                                        this.props.enableField(fields[ind+1]);
                                        // Disable the Add Button
                                        this.props.enableAddButton(false)
                                    }
                                    else{
                                        // Enable the Add Button
                                        this.props.enableAddButton(true)
                                    }
								}}
								isExplicitDown={this.state.isExplicitDown[key]}
								onExplicitDown={(e) => this.setExplicitDown(key)}
								onExplicitUp={(e) => this.setExplicitUp(key)}
								hydrateTask={this.props.hydrateTasks[key]}
								style={{height:'50px'}}
								setKeyboardShown={this.props.setKeyboardShown}
								doesSearchExist={this.props.doesSearchExist}
							/>
						))
					}
				</form>
		)
	}
}


export class DiscardForm extends React.Component{
	constructor(props){
		super(props);
	}

	render(){
		let denormOutfit = null;
		console.log('denormOutfit = ', denormOutfit)

		return(
			<div className={Styles.modal} style={this.props.customStyles}>
				<Elevation 
					z={10}
					style={{
						width: 'auto',
    					display: 'flex',
    					'align-items': 'center',
    					'justify-content': 'center',
    					height: 'auto',
					}}
				>
					<div 
						id="form_container_add_item" 
						className={FormStyles.discardFormViewContainer_div}
					>
						<div id="prompt">
							<div style={{'text-align':'center','width':'75%','margin':'auto','margin-bottom':'60px'}}>
								<div style={{'text-align':'left'}}>
									<p style={{color: '#353535'}}> { this.props.message } </p>
								</div>
							</div>
							<div style={{
								width:'75%',
								margin: 'auto',
								position: 'relative',
								height: '36px'
							}}>
								<Button 
									//className={FormStyles.formL3Button} 
									style={{position:'absolute', left:'0px', top:'0px'}} 
									label="continue"
									unelevated
									onClick={(e) => {
										//this.props.submitAction(this.props.requestedNav, this.props.isOverlay);
										//this.props.clearUpdates();
										//this.props.clearInvalidations();
										e.stopPropagation();
										this.props.submitAction();
									}}
								/>
								<Button 
									//className={FormStyles.formL3Button} 
									style={{position:'absolute', right:'0px', top:'0px'}} 
									label="cancel"
									outlined
									onClick={(e) => {
										e.stopPropagation();
										//this.props.cancelAction(OxiAppConstants.FormType.DISCARD_EDITS, this.props.isOverlay);
										this.props.cancelAction(this.props.formType, this.props.isOverlay);
									}}
								/>
							</div>
						</div>
					</div>
				</Elevation> 
			</div>
		);
	}
}


const InvalidPasswordPrompt = ({props}) => (
	<div className={CreateAccountStyles.invalidInputPrompt_div}>
		{
			!props.validPasswordLength ? 
				(
					<div className={CreateAccountStyles.invalidMessageContainer_div}>
						<div className={CreateAccountStyles.invalidMessage_div}>
							At least 10 characters
						</div>
					</div>
				) : 
				null
		}
		{
			!props.validPasswordUppercase ? 
				(
					<div className={CreateAccountStyles.invalidMessageContainer_div}>
						<div className={CreateAccountStyles.invalidMessage_div}>
							At least 1 uppercase character
						</div>
					</div>
				) : 
				null
		}
		{
			!props.validPasswordLowercase ? 
				(
					<div className={CreateAccountStyles.invalidMessageContainer_div}>
						<div className={CreateAccountStyles.invalidMessage_div}>
							At least 1 lowercase character
						</div>
					</div>
				) : 
				null
		}
		{
			!props.validPasswordNumber ? 
				(
					<div className={CreateAccountStyles.invalidMessageContainer_div}>
						<div className={CreateAccountStyles.invalidMessage_div}>
							At least 1 number
						</div>
					</div>
				) : 
				null
		}
	</div>
)

//TODO:  Make sure to perfom server side validation as well.
const validateEmail = (email) => {
	// TODO: this regex used as a value for rmwc TextField's pattern prop throws an error: Invalid expression... Lone quantifier brackets
    // regular expression that accepts unicode
    var re = /^(([^<>()\[\]\.,;:\s@\"]+(\.[^<>()\[\]\.,;:\s@\"]+)*)|(\".+\"))@(([^<>()[\]\.,;:\s@\"]+\.)+[^<>()[\]\.,;:\s@\"]{2,})$/i;
    return re.test(String(email).toLowerCase());
}

export const CreateAccountField = ({props}) => {
	var isValid = true;

	const {
		onChange,
		onSelect,
	} = props;
	
	const {
		fieldCompleteness,
		name,
	} = props;
	
	for(let requirement in fieldCompleteness[name]){
		if(!fieldCompleteness[name][requirement]){
			isValid = false;
			break;
		}
	}

	return (
		<div className={CreateAccountStyles.inputContainer_div}>
			<TextField
				//style={CreateAccountStyles.inputTextContainer_div}
				style={{width: '100%'}}
				theme="secondary"
				outlined
				label={name}
				onChange={onChange}
				//invalid={Object.keys(fieldCompleteness[name]).reduce((accum, req) => (!fieldCompleteness[name][req] && accum), true)}
				invalid={!isValid}
				onFocus={onSelect}
			/>
			{/*<InputTextFieldAccount props={{
				containerStyle: CreateAccountStyles.inputTextContainer_div, 
				inputStyle: (props.selectedFieldName === props.name ? CreateAccountStyles['inputText_input--selected'] : CreateAccountStyles.inputText_input), 
				name: props.name, 
				placeholder: props.placeholder, 
				onChange: props.onChange,
				onSelect: props.onSelect,
				selectedFieldName: props.selectedFieldName
			}}/>
			<div className={CreateAccountStyles.validatorIconContainer_div}>
				<div className={CreateAccountStyles.validatorIcon_div}>
					{
						props.isValid ? 
							<SvgIcon name='OkIcon' fill='#6dd7b4'/> :
							<div style={{
								width:'10px', 
								height:'10px', 
								'border-radius':'5px', 
								'background-color':'#b46262', 
								position:'absolute', 
								top: '10px',
								left: 'calc(50% - 5px)'
							}} />
					}
				</div>
			</div>*/}
		</div>
	);
}

export class CreateAccountForm extends React.Component{
	constructor(props){
		super(props);

		let sharedState = {
			fieldValues:{
				'email':'',
				'username':'',
				'password':'',
			},
			fieldPlaceHolders:{
				'email':'Email',
				'username':'Username',
				'password':'Password',
			},
			fieldCompleteness:{
				email:{
					'validEmailSyntax': false,
				},
				username:{
					'validUsername': true,
				},
				password:{
					'validPasswordLength': false,
					'validPasswordUppercase': false,
					'validPasswordNumber': false,
					'validPasswordLowercase': false,
				},
			},
			'selectedFieldName': ''		
		};

		this.state = this.props.accountType === 'shopper' ? 
			({
				...sharedState,
			}) :
			this.props.accountType === 'retailer' ? 
				({
					...sharedState,
					fieldValues: {
						...sharedState.fieldValues,
						'country':'',
						'state':'',
						'city':'',
						'address1':'',
						'address2':'',
					},
					fieldPlaceHolders:{
						...sharedState.fieldPlaceHolders,
						'username': 'Company Name',
						'email': 'Company Email',
						'country':'Country',
						'state':'State',
						'city':'City',
						'address1':'Address 1',
						'address2':'Address 2',						
					},
					fieldCompleteness:{
						...sharedState.fieldCompleteness,
						'country':{},
						'state':{},
						'city':{},
						'address1':{},
						'address2':{},
					}
				}) :
				({
					...sharedState,
				});

		this._handleOnSubmit = this._handleOnSubmit.bind(this);
		this._handleInputFieldChange = this._handleInputFieldChange.bind(this);
		this._handleInputSelect = this._handleInputSelect.bind(this);
		this.validatePassword = this.validatePassword.bind(this);
	}

	_handleOnSubmit(){

		const {validEmailSyntax} = this.state.fieldCompleteness.email;
		const {validPasswordLength, validPasswordLowercase, validPasswordNumber, validPasswordUppercase} = this.state.fieldCompleteness.password;
		const {validUsername} = this.state.fieldCompleteness.username;

		if(validEmailSyntax && (validPasswordLength && validPasswordLowercase && validPasswordNumber && validPasswordUppercase) && validUsername){
			if(this.props.accountType === 'shopper'){
				this.props.createUser(this.state.fieldValues).then(
					() => this.setState({submitMessage: 'Almost done! Use the link we emailed you to activate your account.'}),
					() => this.setState({submitMessage: 'Could not create the account. The username or email may already be in use.'})
				);
			}
			else if (this.props.accountType === 'retailer'){
				this.props.createCompany(this.state.fieldValues);
			}
		}
		//Clear email password and username from react state
		//this.setState({
		//	'email':'',
		//	'password':'',
		//	'username':''
		//});
	}

	validatePassword(password) {
		let validPasswordLength = false;
		let validPasswordUppercase = false;
		let validPasswordNumber = false;
		let validPasswordLowercase = false;
		//At least one lowercase character
		if ((/[a-z]/g).test(password)){
			validPasswordLowercase = true
		}
		//At least one uppercase character
		if ((/[A-Z]/g).test(password)){
			validPasswordUppercase = true;
		}
		//At least one digit in password
		if ((/[0-9]/g).test(password)){
			validPasswordNumber = true
		}
		//At least 10 characters long
		if (password.length >= 10){
			validPasswordLength = true;
		}

		this.setState(prevState => ({
			...prevState,
			fieldCompleteness:{
				...prevState.fieldCompleteness,
				password:{
					...prevState.fieldCompleteness.password,
					'validPasswordLength': validPasswordLength,
					'validPasswordUppercase': validPasswordUppercase,
					'validPasswordNumber': validPasswordNumber,
					'validPasswordLowercase': validPasswordLowercase,	
				}
			}	
		}));
	}

	_handleInputFieldChange(field, value){
		this.setState(prevState => ({
			...prevState,
			fieldValues:{
				...prevState.fieldValues,
				[field]: value,
			}
		}));

		switch(field){
			case 'email':
				let isEmailValid = validateEmail(value);
				this.setState(prevState => ({
					...prevState,
					fieldCompleteness:{
						...prevState.fieldCompleteness,
						[field]:{
							validEmailSyntax: isEmailValid,
						}
					}
				}));
				break;
			case 'password':
				this.validatePassword(value);
				break;
			case 'username':
				break;
			default:
				break
		}

	}

	_handleInputSelect(name, e){
		console.log('_handleInputSelect triggered')
		this.setState(prevState => ({
			selectedFieldName: name
		}))
	}

	render(){
		return(
			<div style={{display: 'flex', 'justify-content':'center'}}>
				<div className={CreateAccountStyles.accountFormContainer_div}>
					<div>
						{
							(<form action="" method="POST">
								<div className={CreateAccountStyles.formContent_div}>
									{
										Object.keys(this.state.fieldValues).map((field, ind) => {
											const fieldValidReducer = (accumulator, currentValue) => (accumulator && this.state.fieldCompleteness[field][currentValue]);
											return(
												<React.Fragment>
													<CreateAccountField 
														props={{
															key:ind,
															name:field, 
															placeholder:this.state.fieldPlaceHolders[field], 
															onChange: (e) => this._handleInputFieldChange(field, e.target.value),
															selectedFieldName: this.state.selectedFieldName,
															onSelect: (e) => this._handleInputSelect(field, e),
															isValid: Object.keys(this.state.fieldCompleteness[field]).reduce(fieldValidReducer, true),
															fieldCompleteness: this.state.fieldCompleteness,
														}}/>
													{
														field === 'password' ? 
															(<div 
																//style={{height:'68px', 'padding-top':'10px'}}
																className={CreateAccountStyles.invalidInputPromptContainer_div}
															>
																{
																	!(this.state.fieldCompleteness[field].validPasswordLength && 
																		this.state.fieldCompleteness[field].validPasswordLowercase && 
																		this.state.fieldCompleteness[field].validPasswordNumber && 
																		this.state.fieldCompleteness[field].validPasswordUppercase) ?
																		<InvalidPasswordPrompt props={{
																			validPasswordLength: this.state.fieldCompleteness[field].validPasswordLength,
																			validPasswordUppercase: this.state.fieldCompleteness[field].validPasswordUppercase,
																			validPasswordLowercase: this.state.fieldCompleteness[field].validPasswordLowercase,
																			validPasswordNumber: this.state.fieldCompleteness[field].validPasswordNumber
																		}}/> :
																		null
																}
															</div>) : 
															null
													}
												</React.Fragment>
											);
										})
									}
									<div 
										//className={CreateAccountStyles.inputContainer_div} 
										className={CreateAccountStyles.submitContainer_div}
										//style={{
										//	'margin-top':'35px', 'height':'30px',

										//}}
									>
										<div className={CreateAccountStyles.termsTextContainer_div}>
											{/*<div className={CreateAccountStyles.inputAcceptTermsContainer_div}>
												<div className={CreateAccountStyles.inputAcceptTerms_div}>
													<input type='checkbox' className={CreateAccountStyles.inputAcceptTerms_checkbox}>
													</input>
												</div>
											</div>*/}
											<div className={CreateAccountStyles.textAcceptTermsContainer_div}>
												<div className={CreateAccountStyles.textAcceptTerms_div}>
													<p>By clicking submit, you acknowledge to have read and agree to our terms and conditions and privacy policy:
														<a 
															className={CreateAccountStyles.legalLink_a}
															style={{
																'margin-top':'5px',
															}}
															href="/legal/privacy-policy.html"
															target="_blank"
														>
															Privacy Policy 
														</a>
														<a 
															className={CreateAccountStyles.legalLink_a}
															href="/legal/terms-and-conditions.html"
															target="_blank"
														>
															Terms and Conditions
														</a>
													</p>
												</div>
											</div>
										</div>
										<div
											id="accountSubmitBtn_div"
											//style={{
											//	display: 'flex',
											//	'justify-content':'center',
											//	'margin-top': '15px',
											//}}
										>
											<Button
												theme={["textPrimaryOnDark", "primaryBg"]}
												label="submit"
												raised
												onClick={(e) => {
													e.preventDefault();
													logout(true);
													this._handleOnSubmit();
												}} 
											/>
										</div>
										{
											this.state.submitMessage ?
												<p role="status" style={{'text-align':'center', 'font-size':'1.4rem', 'margin-top':'15px'}}>{this.state.submitMessage}</p> :
												null
										}
										{/*<div className={CreateAccountStyles.submitBtnContainer1_div}>										
											<div className={CreateAccountStyles.submitBtnContainer_div}>
												<div
													className={CreateAccountStyles.submitBtn_div} 
													onClick={
														() => {
															logout();
															this._handleOnSubmit()
														}
													} 
													style={{'text-align':'center'}}>
													SUBMIT
												</div>
											</div>
										</div>*/}
									</div>
								</div>
							</form>)
						}
					</div>
				</div>
			</div>
		);
	}
}

export default FormDeck
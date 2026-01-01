import React from 'react';
import PropTypes from 'prop-types';
import { withTranslation } from 'react-i18next';
import {
  Breadcrumb,
  VideoCard,
  Button,
  Input,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Dropdown,
} from '@kerberos-io/ui';
import { Link, withRouter } from 'react-router-dom';
import { connect } from 'react-redux';
import { getEvents } from '../../actions/agent';
import config from '../../config';
import doSearch from '../../api/search';
import doImageSearch from '../../api/searchImage';
import doAudioSearch from '../../api/searchAudio';
import './Media.scss';
import { isDebugEvent } from '../../utils/events';

class Media extends React.Component {
  constructor() {
    super();
    this.state = {
      timestamp_offset_start: 0,
      timestamp_offset_end: 0,
      number_of_elements: 12,
      isScrolling: false,
      open: false,
      currentRecording: '',
      search: '',
      searchResults: [],
      isSearching: false,
      selectedFile: null,
      selectedFilePreview: null,
      selectedStrategy: 'top_k_mean',
      topK: 10,
      searchType: 'vision',
    };
    this.handleSearch = this.handleSearch.bind(this);
    this.handleKeyPress = this.handleKeyPress.bind(this);
    this.handleSearch = this.handleSearch.bind(this);
    this.handleKeyPress = this.handleKeyPress.bind(this);
    this.handleSearchTypeChange = this.handleSearchTypeChange.bind(this);
    this.handleFileChange = this.handleFileChange.bind(this);
    this.removeFile = this.removeFile.bind(this);
    this.trackScrolling = this.trackScrolling.bind(this);
  }

  componentDidMount() {
    const { dispatchGetEvents } = this.props;
    dispatchGetEvents(this.state);
    document.addEventListener('scroll', this.trackScrolling);
    const storedStrategy = localStorage.getItem('semantic_search_strategy');
    const storedTopK = parseInt(
      localStorage.getItem('semantic_search_top_k'),
      10
    );
    const nextState = {};
    if (storedStrategy) {
      nextState.selectedStrategy = storedStrategy;
    }
    if (!Number.isNaN(storedTopK) && storedTopK > 0) {
      nextState.topK = storedTopK;
    }
    if (Object.keys(nextState).length > 0) {
      this.setState(nextState);
    }
  }

  componentWillUnmount() {
    document.removeEventListener('scroll', this.trackScrolling);
  }

  handleSearch(event) {
    this.setState({
      search: event.target.value,
    });
  }

  handleFileChange(event) {
    const { topK } = this.state;
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        this.setState({
          selectedFile: file,
          selectedFilePreview: reader.result,
          isSearching: true,
        });

        doImageSearch(
          file,
          topK,
          (data) => {
            this.setState({
              searchResults: data.results,
              isSearching: false,
              search: file.name,
            });
          },
          () => {
            this.setState({
              isSearching: false,
            });
          }
        );
      };
      reader.readAsDataURL(file);
    }
  }

  handleSearchTypeChange(value) {
    this.setState({
      searchType: value[0],
    });
  }

  handleKeyPress(event) {
    if (event.key === 'Enter') {
      const { search, selectedStrategy, topK, searchType } = this.state;
      if (search) {
        this.setState({ isSearching: true });
        const onSuccess = (data) => {
          this.setState({
            searchResults: data.results,
            isSearching: false,
          });
        };
        const onError = () => {
          this.setState({
            isSearching: false,
          });
        };
        if (searchType === 'audio') {
          doAudioSearch(search, topK, onSuccess, onError);
        } else {
          doSearch(search, topK, selectedStrategy, onSuccess, onError);
        }
      } else {
        this.setState({ searchResults: [] });
      }
    }
  }

  handleClose() {
    this.setState({
      open: false,
      currentRecording: '',
    });
  }

  trackScrolling() {
    const { events, dispatchGetEvents } = this.props;
    const { isScrolling } = this.state;
    const wrappedElement = document.getElementById('loader');
    if (!isScrolling && this.isBottom(wrappedElement)) {
      this.setState({
        isScrolling: true,
      });
      // Get last element
      const lastElement = events[events.length - 1];
      if (lastElement) {
        this.setState({
          timestamp_offset_end: parseInt(lastElement.timestamp, 10),
        });
        dispatchGetEvents(this.state, () => {
          setTimeout(() => {
            this.setState({
              isScrolling: false,
            });
          }, 1000);
        });
      }
    }
  }

  removeFile() {
    this.setState({
      selectedFile: null,
      selectedFilePreview: null,
      searchResults: [],
      search: '',
    });
    if (this.fileInput) {
      this.fileInput.value = '';
    }
  }

  isBottom(el) {
    return el.getBoundingClientRect().bottom + 50 <= window.innerHeight;
  }

  openModal(file) {
    this.setState({
      open: true,
      currentRecording: file,
    });
  }

  render() {
    const { events, eventsLoaded, t } = this.props;
    const {
      isScrolling,
      open,
      currentRecording,
      search,
      searchResults,
      selectedFile,
      selectedFilePreview,
      searchType,
    } = this.state;
    const searchTypes = [
      { label: 'Video (vision)', value: 'vision' },
      { label: 'Audio', value: 'audio' },
    ];
    const visibleEvents = events.filter((event) => !isDebugEvent(event));
    return (
      <div id="media">
        <Breadcrumb
          title={t('recordings.title')}
          level1={t('recordings.heading')}
          level1Link=""
        >
          <Link to="/settings">
            <Button
              label={t('breadcrumb.configure')}
              icon="preferences"
              type="default"
            />
          </Link>
        </Breadcrumb>

        <div
          className="search-bar"
          style={{
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ flex: 1 }}>
            <Input
              placeholder="Search recordings..."
              value={search}
              onChange={this.handleSearch}
              onKeyPress={this.handleKeyPress}
            />
          </div>
          <div style={{ minWidth: '220px' }}>
            <Dropdown
              isRadio
              label="Search type"
              items={searchTypes}
              selected={[searchType]}
              onChange={this.handleSearchTypeChange}
              shorten
              shortenType="end"
            />
          </div>
          <input
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            ref={(fileInput) => {
              this.fileInput = fileInput;
            }}
            onChange={this.handleFileChange}
          />

          <Button
            label={selectedFile ? 'Change Image' : t('Upload Image')}
            icon="upload"
            type="default"
            onClick={() => this.fileInput.click()}
            style={{ height: '50px', fontSize: '16px', padding: '0 30px' }}
          />
        </div>

        {selectedFilePreview && (
          <div
            className="image-preview-container"
            style={{ marginBottom: '20px', display: 'flex' }}
          >
            <div
              className="image-preview"
              style={{
                position: 'relative',
                height: '150px',
                width: '266px',
              }}
            >
              <img
                src={selectedFilePreview}
                alt="Preview"
                style={{
                  height: '100%',
                  width: '100%',
                  borderRadius: '4px',
                  objectFit: 'cover',
                  border: '1px solid #ccc',
                }}
              />
              <div
                className="remove-image"
                onClick={this.removeFile}
                role="button"
                tabIndex={0}
                onKeyDown={() => {}}
                style={{
                  position: 'absolute',
                  top: '-10px',
                  right: '-10px',
                  background: 'white',
                  color: '#333',
                  borderRadius: '50%',
                  width: '24px',
                  height: '24px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
                  border: '1px solid #ddd',
                }}
              >
                &times;
              </div>
            </div>
          </div>
        )}

        <div className="stats grid-container --four-columns">
          {searchResults.length > 0 && search
            ? searchResults.map((result) => {
                const filename = result.path.split('/').pop();
                let dateDisplay = '';
                let timeDisplay = '';
                const similarityValue =
                  typeof result.similarity_percent === 'number'
                    ? result.similarity_percent
                    : parseFloat(result.similarity_percent);
                const similarityLabel = Number.isFinite(similarityValue)
                  ? `${similarityValue.toFixed(2)}%`
                  : '';
                try {
                  const timestamp = parseInt(filename.split('_')[0], 10);
                  const date = new Date(timestamp * 1000);
                  dateDisplay = date.toLocaleDateString();
                  timeDisplay = date.toLocaleTimeString();
                } catch (e) {
                  // ignore
                }

                return (
                  <div key={result.id} className="search-result-card">
                    <div
                      className="search-result-card__media"
                      onClick={() =>
                        this.openModal(`${config.URL}/file/${filename}`)
                      }
                    >
                      <VideoCard
                        isMediaWall
                        videoSrc={`${config.URL}/file/${filename}`}
                        hours={timeDisplay}
                        month={dateDisplay}
                        videoStatus=""
                        duration=""
                        headerStatus=""
                        headerStatusTitle=""
                        handleClickHD={() => true}
                        handleClickSD={() => true}
                      />
                    </div>
                    {similarityLabel && (
                      <div className="search-result-card__meta">
                        Similarity: {similarityLabel}
                      </div>
                    )}
                  </div>
                );
              })
            : visibleEvents.map((event) => {
                return (
                  <div
                    key={event.key}
                    onClick={() =>
                      this.openModal(`${config.URL}/file/${event.key}`)
                    }
                  >
                    <VideoCard
                      isMediaWall
                      videoSrc={`${config.URL}/file/${event.key}`}
                      hours={event.time}
                      month={event.short_day}
                      videoStatus=""
                      duration=""
                      headerStatus="success"
                      headerStatusTitle={t('events.type_motion')}
                      label={event.camera_name}
                      handleClickHD={() => true}
                      handleClickSD={() => true}
                    />
                  </div>
                );
              })}
        </div>
        {open && (
          <Modal>
            <ModalHeader
              title="View recording"
              onClose={() => this.handleClose()}
            />
            <ModalBody>
              <video controls autoPlay>
                <source src={currentRecording} type="video/mp4" />
              </video>
            </ModalBody>
            <ModalFooter
              right={
                <>
                  <a
                    href={currentRecording}
                    download="video"
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Button
                      label="Download"
                      icon="download"
                      type="button"
                      buttonType="button"
                    />
                  </a>
                  <Button
                    label="Close"
                    icon="cross-circle"
                    type="button"
                    buttonType="button"
                    onClick={() => this.handleClose()}
                  />
                </>
              }
            />
          </Modal>
        )}

        {!isScrolling && eventsLoaded !== 0 && (
          <div id="loader">
            <div className="lds-ripple">
              <div />
              <div />
            </div>
          </div>
        )}
      </div>
    );
  }
}

const mapStateToProps = (state /* , ownProps */) => ({
  events: state.agent.events,
  eventsLoaded: state.agent.eventsLoaded,
});

const mapDispatchToProps = (dispatch) => ({
  dispatchGetEvents: (eventFilter, success, error) =>
    dispatch(getEvents(eventFilter, success, error)),
});

Media.propTypes = {
  t: PropTypes.func.isRequired,
  events: PropTypes.objectOf(PropTypes.object).isRequired,
  eventsLoaded: PropTypes.number.isRequired,
  dispatchGetEvents: PropTypes.func.isRequired,
};

export default withTranslation()(
  withRouter(connect(mapStateToProps, mapDispatchToProps)(Media))
);

const agent = (
  state = {
    config: {},
    dashboard: {},
    events: [],
    eventfilter: {},
    eventsLoaded: -1,
  },
  action
) => {
  switch (action.type) {
    case 'ADD_REGION':
      return {
        ...state,
        config: {
          ...state.config,
          config: {
            ...state.config.config,
            region: {
              ...state.config.config.region,
              polygon: [
                {
                  id: action.id,
                  coordinates: action.polygon.points,
                },
              ],
            },
          },
        },
      };
    case 'REMOVE_REGION':
      return {
        ...state,
        config: {
          ...state.config,
          config: {
            ...state.config.config,
            region: {
              ...state.config.config.region,
              polygon: [],
            },
          },
        },
      };
    case 'UPDATE_REGION':
      return {
        ...state,
        config: {
          ...state.config,
          config: {
            ...state.config.config,
            region: {
              ...state.config.config.region,
              polygon: [
                {
                  id: action.id,
                  coordinates: action.polygon.points,
                },
              ],
            },
          },
        },
      };

    case 'GET_CONFIG':
      return {
        ...state,
        config: action.config,
      };

    case 'UPDATE_CONFIG':
      if (action.field === '') {
        return {
          ...state,
          config: {
            ...state.config,
            config: action.value,
          },
        };
      }

      const levels = action.field.split('.');
      if (levels.length === 1) {
        return {
          ...state,
          config: {
            ...state.config,
            config: {
              ...state.config.config,
              [action.field]: action.value,
            },
          },
        };
      }

      return {
        ...state,
        config: {
          ...state.config,
          config: {
            ...state.config.config,
            [levels[0]]: {
              ...state.config.config[levels[0]],
              [levels[1]]: action.value,
            },
          },
        },
      };

    case 'GET_DASHBOARD':
      return {
        ...state,
        dashboard: action.dashboard,
      };

    case 'GET_EVENTS':
      const { timestamp_offset_end } = action.filter;
      const { events } = action;
      return {
        ...state,
        eventsLoaded: events.length,
        events:
          timestamp_offset_end === 0
            ? [...events]
            : [...state.events, ...events],
        eventfilter: action.eventfilter,
      };

    default:
      return state;
  }
};

export default agent;

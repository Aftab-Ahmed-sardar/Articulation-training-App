export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type AppStackParamList = {
  Home: undefined;
  InterviewSetup: undefined;
  InterviewSession: undefined;
  InterviewReport: { sessionId: number };
  ArticulationCategories: undefined;
  ArticulationSession: undefined;
  ArticulationSummary: undefined;
};

export type RootStackParamList = AuthStackParamList & AppStackParamList;

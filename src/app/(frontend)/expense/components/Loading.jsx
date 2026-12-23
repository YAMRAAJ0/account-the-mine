'use client';
import React from 'react';
import AppLoader from '../../components/AppLoader';

export const Loading = ({ label = 'Loading expenses...' }) => {
  return <AppLoader label={label} />;
};

export default Loading;

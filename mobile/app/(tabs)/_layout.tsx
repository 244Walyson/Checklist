import React from "react";
import { Tabs } from "expo-router";
import TabBar from "@/src/components/shared/nav-bar";

const TabLayout = () => {
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
      initialRouteName="home"
      backBehavior="history"
    >
      <Tabs.Screen name="home" />
    </Tabs>
  );
};

export default TabLayout;
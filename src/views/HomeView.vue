<template>
  <h1>Parrot</h1>
  <div class="content-medium">
    <p>Choose your favourite book and practice your English skills.</p>
    <h2>How to use?</h2>
    <ol class="howto text-left">
      <li>Register account</li>
      <li>Add book content <RouterLink to="/account/books">Books</RouterLink></li>
      <li>
        You can configure your 
        <a href="https://play.google.com/store/apps/details?id=org.readera" target="_blank">ReadEra app</a> 
        book reader to use parrot
      </li>
      <li>
	Add the search engine address<br>
	<RouterLink to="/words/search?q=%s">https://parrot.reu.pl/words/search?q=%s</RouterLink><br>
        Configure your ReadEra app to use parrot.reu.pl as translator. Click "Więcej" ("More") to configure translator in ReadEra app.<br>
        <img src="/img/Screenshot1.jpg" alt="Screenshot 1 from ReadEra app">
      </li>
      <li>
        Next click "DOSTOSUJ".<br>
        <img src="/img/Screenshot2.jpg" alt="Screenshot 2 from ReadEra app">
      </li>
      <li>
        Choose "Tłumacz" to configure translator link.<br>
        <img src="/img/Screenshot3.jpg" alt="Screenshot 3 from ReadEra app">
      </li>
      <li>
        Choose your browser you want to use and tab "Edycja".<br>
        <img src="/img/Screenshot4.jpg" alt="Screenshot 4 from ReadEra app">
      </li>
      <li>
        ReadEra has defined translators. Find "Własna wartość" field and click "Edycja".<br>
        <img src="/img/Screenshot5.jpg" alt="Screenshot 5 from ReadEra app">
      </li>
      <li>
        Write here link for translator: "https://parrot.reu.pl/words/search?q={text}&amp;lang={lang}" and click "ZACHOWAJ".<br>
        <img src="/img/Screenshot6.jpg" alt="Screenshot 6 from ReadEra app">
      </li>
      <li>
        Now everytime when you want to translate some phrase, click "Przetłumacz".<br>
        <img src="/img/Screenshot6a.jpg" alt="Screenshot 7 from ReadEra app">
      </li>
      <li>
        You will be redirected to website translation. If you see "Translating..." that means server is working.<br>
        <img src="/img/Screenshot7.jpg" alt="Screenshot 8 from ReadEra app">
      </li>
      <li>
        Translation result is in the second text field. You can change it and save as your flashcard.<br>
        <img src="/img/Screenshot8.jpg" alt="Screenshot 9 from ReadEra app">
      </li>
      <li>
        Flashcard is created, and 2 sentences has been found with this word.<br>
        <img src="/img/Screenshot9.jpg" alt="Screenshot 10 from ReadEra app">
      </li>
      <li>
        When you want to practice words go <RouterLink to="/account/books">Book list</RouterLink>
      </li>
    </ol>
    <p>&nbsp;</p>
    <p>&nbsp;</p>
  </div>
</template>

<script>

export default {
  name: 'HomeView',
}
</script>

<style>
.text-left {
  text-align: left;
}
.howto li {
  margin-top: 20px;
  font-size: 19px;
}
</style>

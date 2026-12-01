const membershipUrl = 'https://www.youtube.com/@Bella_music_Official_channel/join';
function appendMembershipLink(){
  if(!membershipUrl)return;
  const link=document.createElement('a');
  link.href=membershipUrl;
  link.textContent='完整版・加入 YouTube 會員';
  document.querySelector('#actions').append(link);
}
